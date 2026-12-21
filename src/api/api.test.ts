import { describe, expect, it, vi } from 'vitest';
import {
  createApiClient,
  createFetchTransport,
  withMock,
} from './apiClient';
import {
  ApiError,
  getApiErrorMessage,
  isNotFoundError,
  normalizeApiError,
  parseHttpErrorResponse,
} from './apiError';
import { clearAccessToken, getAccessToken } from './authTokenStorage';
import { updateAnomaly } from './endpoints/anomaly.api';
import {
  createFactory,
  getFactoryById,
  listFactories,
  searchFactoriesByName,
  updateFactory,
} from './endpoints/factory.api';
import { getSensorsByFactory } from './endpoints/sensor.api';
import { createHttpAuthService } from './httpAuthService';
import {
  API_ROUTES,
  API_ROUTE_TEMPLATES,
  buildRoutePath,
  matchRouteTemplate,
} from './apiRoutes';

describe('API Routes', () => {
  it('builds encoded paths from centralized templates and matches them back', () => {
    const sensorLogPath = API_ROUTES.factories.sensorLogs('F 101', 'S/01');
    expect(sensorLogPath).toBe('/api/v1/factories/F%20101/sensors/S%2F01/logs');

    const params = matchRouteTemplate(
      API_ROUTE_TEMPLATES.factorySensorLogs,
      sensorLogPath,
    );
    expect(params).toEqual({ factoryId: 'F 101', sensorId: 'S/01' });

    expect(
      buildRoutePath('/api/v2/buildings/:id/trades', { id: 'B-10' }),
    ).toBe('/api/v2/buildings/B-10/trades');
  });
});

describe('API Error Handling', () => {
  it('parses structured back-end error envelopes and status codes', () => {
    const err404 = parseHttpErrorResponse(404, {
      code: 'FACTORY_NOT_FOUND',
      message: 'Factory "F-999" does not exist.',
    });
    expect(err404).toBeInstanceOf(ApiError);
    expect(err404.code).toBe('NOT_FOUND');
    expect(err404.status).toBe(404);
    expect(err404.serverCode).toBe('FACTORY_NOT_FOUND');
    expect(err404.message).toBe('Factory "F-999" does not exist.');
    expect(isNotFoundError(err404)).toBe(true);

    const err503 = parseHttpErrorResponse(503, {
      code: 'SERVICE_UNAVAILABLE',
      message: 'Database maintenance in progress',
    });
    expect(err503.code).toBe('SERVER_ERROR');
    expect(err503.status).toBe(503);
    expect(isNotFoundError(err503)).toBe(false);
    expect(getApiErrorMessage(err503)).toBe('Database maintenance in progress');
  });

  it('normalizes network and timeout failures into structured ApiError instances', () => {
    const networkErr = normalizeApiError(new TypeError('Failed to fetch'));
    expect(networkErr.code).toBe('NETWORK_ERROR');
    expect(networkErr.status).toBeNull();
    expect(networkErr.message).toMatch(/網路連線/);

    const abortErr = new Error('The operation was aborted');
    abortErr.name = 'AbortError';
    const timeoutErr = normalizeApiError(abortErr);
    expect(timeoutErr.code).toBe('TIMEOUT');
    expect(timeoutErr.message).toMatch(/逾時/);
  });
});

describe('Fetch Transport, Domain APIs & withMock', () => {
  it('fetches factories and handles 404 and 500 responses', async () => {
    const fetchMock = vi.fn<typeof fetch>(async (input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url === 'https://api.example.com/api/v1/factories') {
        return new Response(
          JSON.stringify({
            items: [
              {
                factory_id: 'F-700',
                name: 'Live Backend Mill',
                carbon_balance: 999,
                latest_sale: {
                  transaction_time: '2026-12-10 12:00',
                  quantity_sold: 45,
                },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      if (url === 'https://api.example.com/api/v1/factories/MISSING') {
        return new Response(
          JSON.stringify({
            code: 'NOT_FOUND',
            message: 'Factory "MISSING" does not exist.',
          }),
          { status: 404, headers: { 'Content-Type': 'application/json' } },
        );
      }
      return new Response(
        JSON.stringify({
          code: 'INTERNAL_ERROR',
          message: 'Upstream failure',
        }),
        { status: 500, headers: { 'Content-Type': 'application/json' } },
      );
    });

    const client = createApiClient(
      createFetchTransport({
        baseUrl: 'https://api.example.com/',
        fetchImpl: fetchMock,
      }),
    );

    const factories = await listFactories(client);
    expect(factories).toEqual([
      {
        id: 'F-700',
        name: 'Live Backend Mill',
        carbonBalance: 999,
        latestSale: {
          transactionTime: '2026-12-10 12:00',
          quantitySold: 45,
        },
      },
    ]);

    expect(await getFactoryById(client, 'MISSING')).toBeNull();

    await expect(getFactoryById(client, 'BOOM')).rejects.toMatchObject({
      code: 'SERVER_ERROR',
      status: 500,
      message: 'Upstream failure',
    });
  });

  it('normalizes malformed 200 JSON responses to INVALID_RESPONSE', async () => {
    const fetchMock = vi.fn<typeof fetch>(
      async () => new Response('<html>not json</html>', { status: 200 }),
    );
    const client = createApiClient(
      createFetchTransport({ fetchImpl: fetchMock }),
    );

    await expect(client.get(API_ROUTES.factories.list())).rejects.toMatchObject({
      code: 'INVALID_RESPONSE',
      status: 200,
    });
  });

  it('sends anomaly resolution status and updater identity to the API', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => new Response(
      JSON.stringify({
        anomaly_id: 'ANM-101',
        factory_id: 'F-101',
        sensor_id: 'S-101',
        type: 'Sensor fault',
        description: 'Reading exceeds the expected range.',
        handling_status: 1,
        log_ids: [],
        handler_employee_ids: [],
        updated_by: 'USR-EMP-1',
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    ));
    const client = createApiClient(
      createFetchTransport({
        baseUrl: 'https://api.example.com',
        fetchImpl: fetchMock,
      }),
    );

    const anomaly = await updateAnomaly(client, 'F-101', 'S-101', 'ANM-101', {
      resolutionStatus: 'resolved',
      updatedBy: 'USR-EMP-1',
    });

    const requestInit = fetchMock.mock.calls[0]?.[1];
    expect(requestInit?.method).toBe('PATCH');
    expect(JSON.parse(String(requestInit?.body))).toEqual({
      handling_status: 1,
      updated_by: 'USR-EMP-1',
    });
    expect(anomaly.updatedBy).toBe('USR-EMP-1');
  });

  it('searches factories by name via name__icontains and creates factories with backend-aligned fields', async () => {
    const fetchMock = vi.fn<typeof fetch>(async (input, init) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (
        init?.method === 'GET'
        && url === 'https://api.example.com/api/v1/factories?name__icontains=%E6%99%B6%E6%98%87'
      ) {
        return new Response(
          JSON.stringify({
            items: [
              {
                factory_id: 'B000000001',
                name: '晶昇半導體廠',
                carbon_balance: 11129.98,
                latest_sale: null,
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }

      if (init?.method === 'POST' && url === 'https://api.example.com/api/v1/factories') {
        const body = JSON.parse(String(init.body));
        return new Response(
          JSON.stringify({
            factory_id: body.factory_id,
            name: body.name,
            address: body.address,
            purpose: body.purpose,
            carbon_balance: body.carbon_balance,
            latest_sale: null,
          }),
          { status: 201, headers: { 'Content-Type': 'application/json' } },
        );
      }

      return new Response(JSON.stringify({ code: 'NOT_FOUND', message: 'Not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    });

    const client = createApiClient(
      createFetchTransport({
        baseUrl: 'https://api.example.com',
        fetchImpl: fetchMock,
      }),
    );

    const matches = await searchFactoriesByName(client, ' 晶昇 ');
    expect(matches).toHaveLength(1);
    expect(matches[0].id).toBe('B000000001');

    const created = await createFactory(client, {
      id: 'B000000002',
      name: '新綠能廠',
      address: '台中市西屯區工業路88號',
      purpose: '儲能設備製造',
      carbonBalance: 500.5,
    });

    const postCall = fetchMock.mock.calls[1];
    expect(postCall?.[1]?.method).toBe('POST');
    expect(JSON.parse(String(postCall?.[1]?.body))).toEqual({
      factory_id: 'B000000002',
      name: '新綠能廠',
      address: '台中市西屯區工業路88號',
      purpose: '儲能設備製造',
      carbon_balance: 500.5,
    });
    expect(created).toEqual({
      id: 'B000000002',
      name: '新綠能廠',
      address: '台中市西屯區工業路88號',
      purpose: '儲能設備製造',
      carbonBalance: 500.5,
      latestSale: null,
    });
  });

  it('uses injected mock data when matched and falls back to real fetch otherwise', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => new Response(
      JSON.stringify({
        items: [
          {
            factory_id: 'F-LIVE',
            name: 'Live Factory',
            carbon_balance: 100,
            latest_sale: null,
          },
        ],
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    ));

    const transport = withMock({
      'GET /api/v1/factories/:factoryId/sensors': ({ params }) => ({
        items: [
          {
            sensor_id: 'S-MOCK',
            factory_id: params.factoryId,
            manufacturer_model: 'Mock Sensor',
            measurement_range: '0-1000 ppm',
            notes: 'Injected via withMock',
          },
        ],
      }),
    })(createFetchTransport({ baseUrl: 'https://api.example.com', fetchImpl: fetchMock }));

    const client = createApiClient(transport);

    // Mocked route: returns mock data without calling fetch
    const sensors = await getSensorsByFactory(client, 'F-LIVE');
    expect(sensors).toHaveLength(1);
    expect(sensors[0].id).toBe('S-MOCK');
    expect(fetchMock).not.toHaveBeenCalled();

    // Unmocked route: falls through to real fetch
    const factories = await listFactories(client);
    expect(factories).toHaveLength(1);
    expect(factories[0].id).toBe('F-LIVE');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('sends new_factory inside POST /api/v1/auth/register when registering an owner with a new factory', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          user_id: '42',
          username: 'new_owner',
          display_name: 'New Owner',
          role: 'owner',
          owned_factory_ids: ['B000000009'],
          assigned_factory_ids: [],
        }),
        { status: 201, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    try {
      const authService = createHttpAuthService('https://api.example.com');
      const user = await authService.register({
        username: 'new_owner',
        displayName: 'New Owner',
        password: 'secret',
        role: 'owner',
        newFactory: {
          id: 'B000000009',
          name: '太陽能示範廠',
          address: '台南市安南區科技路9號',
          purpose: '太陽能模組製造',
          carbonBalance: 1200,
        },
      });

      const [url, init] = fetchSpy.mock.calls[0] ?? [];
      expect(url).toBe('https://api.example.com/api/v1/auth/register');
      expect(init?.method).toBe('POST');
      expect(JSON.parse(String(init?.body))).toEqual({
        username: 'new_owner',
        display_name: 'New Owner',
        password: 'secret',
        role: 'owner',
        new_factory: {
          factory_id: 'B000000009',
          name: '太陽能示範廠',
          address: '台南市安南區科技路9號',
          purpose: '太陽能模組製造',
          carbon_balance: 1200,
        },
      });
      expect(user.ownedFactoryIds).toEqual(['B000000009']);
    } finally {
      fetchSpy.mockRestore();
    }
  });

  it('does not dispatch carbontrade:unauthorized for auth endpoints, only for protected endpoints', async () => {
    const unauthorizedListener = vi.fn();
    window.addEventListener('carbontrade:unauthorized', unauthorizedListener);

    try {
      const client = createApiClient(async () => ({
        status: 401,
        ok: false,
        data: { code: 'UNAUTHORIZED', message: '帳號或密碼錯誤。' },
      }));

      await expect(client.get(API_ROUTES.auth.me())).rejects.toThrow();
      await expect(client.post(API_ROUTES.auth.login(), {})).rejects.toThrow();
      expect(unauthorizedListener).not.toHaveBeenCalled();

      await expect(client.get(API_ROUTES.factories.sensors('F-101'))).rejects.toThrow();
      expect(unauthorizedListener).toHaveBeenCalledTimes(1);
    } finally {
      window.removeEventListener('carbontrade:unauthorized', unauthorizedListener);
    }
  });

  it('stores access_token in localStorage on login, sends Bearer header, and clears on logout', async () => {
    clearAccessToken();
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.endsWith('/api/v1/auth/login')) {
        return new Response(
          JSON.stringify({
            user_id: '7',
            username: 'alice',
            display_name: 'Alice',
            role: 'owner',
            owned_factory_ids: ['F-101'],
            assigned_factory_ids: [],
            access_token: 'jwt-token-123',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      if (url.endsWith('/api/v1/auth/me')) {
        return new Response(
          JSON.stringify({
            user_id: '7',
            username: 'alice',
            display_name: 'Alice',
            role: 'owner',
            owned_factory_ids: ['F-101'],
            assigned_factory_ids: [],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      return new Response(JSON.stringify({ detail: 'Logged out' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    });

    try {
      const authService = createHttpAuthService('https://api.example.com');

      expect(await authService.getCurrentUser()).toBeNull();
      expect(fetchSpy).not.toHaveBeenCalled();

      await authService.login({ username: 'alice', password: 'secret' });
      expect(getAccessToken()).toBe('jwt-token-123');

      const me = await authService.getCurrentUser();
      expect(me?.username).toBe('alice');
      const meHeaders = fetchSpy.mock.calls[1]?.[1]?.headers as Record<string, string>;
      expect(meHeaders.Authorization).toBe('Bearer jwt-token-123');

      await authService.logout();
      expect(getAccessToken()).toBeNull();
    } finally {
      clearAccessToken();
      fetchSpy.mockRestore();
    }
  });

  it('updates user profile via PATCH /api/v1/auth/me and factory via PATCH /api/v1/factories/:id', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (init?.method === 'PATCH' && url === 'https://api.example.com/api/v1/auth/me') {
        const body = JSON.parse(String(init.body));
        return new Response(
          JSON.stringify({
            user_id: '7',
            username: 'alice',
            display_name: body.display_name,
            role: 'owner',
            owned_factory_ids: ['B000000001'],
            assigned_factory_ids: [],
            job_title: body.job_title,
            telephone: body.telephone,
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }

      if (init?.method === 'PATCH' && url === 'https://api.example.com/api/v1/factories/B000000001') {
        const body = JSON.parse(String(init.body));
        return new Response(
          JSON.stringify({
            factory_id: 'B000000001',
            name: body.name,
            address: body.address,
            purpose: body.purpose,
            carbon_balance: body.carbon_balance,
            latest_sale: null,
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }

      return new Response(JSON.stringify({ code: 'NOT_FOUND', message: 'Not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    });

    try {
      const authService = createHttpAuthService('https://api.example.com');
      const updatedUser = await authService.updateProfile({
        displayName: 'Alice Lin',
        jobTitle: '廠長',
        telephone: '0912-345-678',
      });
      expect(updatedUser.displayName).toBe('Alice Lin');
      expect(updatedUser.jobTitle).toBe('廠長');

      const client = createApiClient(
        createFetchTransport({ baseUrl: 'https://api.example.com', fetchImpl: fetchSpy }),
      );
      const updatedFactory = await updateFactory(client, 'B000000001', {
        name: '晶昇二廠',
        address: '新竹市東區光復路99號',
        purpose: '先進封裝',
        carbonBalance: 12000.5,
      });
      expect(updatedFactory).toMatchObject({
        id: 'B000000001',
        name: '晶昇二廠',
        address: '新竹市東區光復路99號',
        purpose: '先進封裝',
        carbonBalance: 12000.5,
      });
    } finally {
      fetchSpy.mockRestore();
    }
  });
});
