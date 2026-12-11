import { describe, expect, it, vi } from 'vitest';
import { createApiClient, createFetchTransport } from './apiClient';
import {
  ApiError,
  getApiErrorMessage,
  isNotFoundError,
  normalizeApiError,
  parseHttpErrorResponse,
} from './apiError';
import {
  createApiFactoryQueryService,
  createConfiguredFactoryQueryService,
} from './apiFactoryQueryService';
import {
  API_ROUTES,
  API_ROUTE_TEMPLATES,
  buildRoutePath,
  matchRouteTemplate,
} from './apiRoutes';
import { createMockApiTransport } from './mockApiTransport';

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
    expect(networkErr.message).toMatch(/network connection/i);

    const abortErr = new Error('The operation was aborted');
    abortErr.name = 'AbortError';
    const timeoutErr = normalizeApiError(abortErr);
    expect(timeoutErr.code).toBe('TIMEOUT');
    expect(timeoutErr.message).toMatch(/timed out/i);
  });
});

describe('Mock API Transport & ApiFactoryQueryService', () => {
  it('serves all factory, sale, exchange, sensor, log, and employee endpoints via mock transport', async () => {
    const service = createConfiguredFactoryQueryService({ mode: 'mock' });

    const factories = await service.listFactories();
    expect(factories).toHaveLength(3);
    expect(factories[0]).toMatchObject({
      id: 'F-101',
      name: 'North Harbor Plant',
      carbonBalance: 1420,
    });

    const missingFactory = await service.getFactoryById('NO-SUCH-FACTORY');
    expect(missingFactory).toBeNull();

    const sales = await service.getSaleRecordsByFactory('F-101');
    expect(sales).toHaveLength(3);
    expect(sales[0].currency).toBe('EUR');

    const exchange = await service.getExchangeById('EX-EU');
    expect(exchange).toMatchObject({
      id: 'EX-EU',
      name: 'European Carbon Exchange',
      country: 'Germany',
      currency: 'EUR',
    });
    expect(await service.getExchangeById('NO-EX')).toBeNull();

    const sensors = await service.getSensorsByFactory('F-101');
    expect(sensors.map((s) => s.id)).toEqual(['S-101', 'S-102']);
    expect(await service.getSensorById('F-101', 'S-101')).not.toBeNull();
    expect(await service.getSensorById('F-101', 'NO-SENSOR')).toBeNull();

    const logs = await service.getSensorLog('F-101', 'S-101');
    expect(logs.length).toBeGreaterThan(0);
    const emptyLogs = await service.getSensorLog('F-101', 'S-102');
    expect(emptyLogs).toEqual([]);

    const employees = await service.getEmployeesByFactory('F-101');
    expect(employees).toHaveLength(2);
    expect(employees[0].name).toBe('Lin Mei-Hua');
  });

  it('throws normalized ApiError on unsupported HTTP methods in mock transport', async () => {
    const client = createApiClient(createMockApiTransport());
    await expect(
      client.post(API_ROUTES.factories.list(), { name: 'Write Attempt' }),
    ).rejects.toMatchObject({
      name: 'ApiError',
      status: 405,
    });
  });
});

describe('Live Fetch Transport & ApiClient', () => {
  it('calls the configured baseUrl + API_ROUTES and maps JSON DTOs to domain models', async () => {
    const fetchMock = vi.fn<typeof fetch>(async (input) => {
      const url = String(input);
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

    const transport = createFetchTransport({
      baseUrl: 'https://api.example.com/',
      fetchImpl: fetchMock,
    });
    const service = createApiFactoryQueryService(createApiClient(transport), {
      sourceLabel: 'Live API',
      isSampleData: false,
    });

    const factories = await service.listFactories();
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

    expect(await service.getFactoryById('MISSING')).toBeNull();

    await expect(service.getFactoryById('BOOM')).rejects.toMatchObject({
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
});
