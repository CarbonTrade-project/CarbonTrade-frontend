import { describe, expect, it, vi } from 'vitest';
import { createApiClient, createFetchTransport } from '../api/apiClient';
import {
  ApiError,
  getApiErrorMessage,
  isNotFoundError,
  normalizeApiError,
  parseHttpErrorResponse,
} from '../api/apiError';
import { createApiFactoryQueryService } from '../api/apiFactoryQueryService';
import { createConfiguredFactoryQueryService } from './createDevQueryService';
import {
  API_ROUTES,
  API_ROUTE_TEMPLATES,
  buildRoutePath,
  matchRouteTemplate,
} from '../api/apiRoutes';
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
    expect(networkErr.message).toMatch(/網路連線/);

    const abortErr = new Error('The operation was aborted');
    abortErr.name = 'AbortError';
    const timeoutErr = normalizeApiError(abortErr);
    expect(timeoutErr.code).toBe('TIMEOUT');
    expect(timeoutErr.message).toMatch(/逾時/);
  });
});

describe('Mock API Transport & ApiFactoryQueryService', () => {
  it('serves all factory, sale, exchange, sensor, log, and employee endpoints via mock transport', async () => {
    const service = createConfiguredFactoryQueryService({ mode: 'mock' });

    const factories = await service.listFactories();
    expect(factories).toHaveLength(3);
    expect(factories[0]).toMatchObject({
      id: 'F-101',
      name: '北港工廠',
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
      name: '歐洲碳交易所',
      country: '德國',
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
    expect(employees[0].name).toBe('林美華');
  });

  it('throws normalized ApiError on unsupported HTTP methods in mock transport', async () => {
    const client = createApiClient(createMockApiTransport());
    await expect(
      client.post(API_ROUTES.factories.detail('F-101'), { name: 'Write Attempt' }),
    ).rejects.toMatchObject({
      name: 'ApiError',
      status: 405,
    });
  });

  it('supports sensor, sensor-log, anomaly, and employee mutations through mock API without mutating global seed', async () => {
    const service = createConfiguredFactoryQueryService({ mode: 'mock' });

    // Sensor CRUD
    const createdSensor = await service.createSensor('F-101', {
      id: 'S-109',
      manufacturer_model: 'Bosch',
      measurementRange: '0–1,000 ppm VOC',
      notes: 'Docking bay trial probe',
    });
    
    expect(createdSensor).toMatchObject({ id: 'S-109', factoryId: 'F-101' });

    await expect(
      service.createSensor('F-101', {
        id: 'S-109',
        manufacturer_model: 'Bosch',
        measurementRange: '0–1,000 ppm VOC',
        notes: '',
      }),
    ).rejects.toMatchObject({ name: 'ApiError', status: 400 });

    const updatedSensor = await service.updateSensor('F-101', 'S-109', {
      manufacturer_model: 'Bosch',
      measurementRange: '0–2,000 ppm VOC',
      notes: 'Recalibrated',
    });
    expect(updatedSensor.manufacturer_model).toBe('Bosch');

    await service.deleteSensor('F-101', 'S-109');
    expect(await service.getSensorById('F-101', 'S-109')).toBeNull();

    // Sensor log create & update
    const createdLog = await service.createSensorLog('F-101', 'S-101', {
      timestamp: '2026-12-05 10:00',
      text: 'Manual stack inspection completed.',
    });
    expect(createdLog.text).toBe('Manual stack inspection completed.');

    const updatedLog = await service.updateSensorLog(
      'F-101',
      'S-101',
      createdLog.id,
      {
        timestamp: '2026-12-05 10:15',
        text: 'Manual stack inspection completed with clean reading.',
      },
    );
    expect(updatedLog.text).toContain('clean reading');

    // Anomalies query, create & update resolution
    const seededAnomalies = await service.getAnomaliesBySensor('F-101', 'S-101');
    expect(seededAnomalies.length).toBeGreaterThanOrEqual(3);
    expect(seededAnomalies.map((a) => a.resolutionStatus)).toEqual(
      expect.arrayContaining(['unresolved', 'resolved']),
    );

    const createdAnomaly = await service.createAnomaly('F-101', 'S-101', {
      type: 'Temperature Drift',
      description: 'Exhaust probe reading 4C above reference.',
      logIds: [createdLog.id],
    });
    expect(createdAnomaly.resolutionStatus).toBe('unresolved');

    const resolvedAnomaly = await service.updateAnomaly(
      'F-101',
      'S-101',
      createdAnomaly.id,
      {
        resolutionStatus: 'resolved',
        handlerEmployeeIds: ['USR-EMP-1'],
        updatedBy: 'USR-EMP-1',
      },
    );
    expect(resolvedAnomaly.resolutionStatus).toBe('resolved');
    expect(resolvedAnomaly.handlerEmployeeIds).toEqual(['USR-EMP-1']);
    expect(resolvedAnomaly.updatedBy).toBe('USR-EMP-1');

    // Employee create, update (including isCompanyEmployee), delete
    const createdEmp = await service.createEmployee('F-101', {
      name: 'Lin External',
      jobTitle: 'External Auditor',
      telephone: '02-2718-9999',
      isCompanyEmployee: false,
    });
    expect(createdEmp.isCompanyEmployee).toBe(false);

    const updatedEmp = await service.updateEmployee('F-101', createdEmp.id, {
      name: 'Lin Internal',
      jobTitle: 'Senior Auditor',
      telephone: '02-2718-9998',
      isCompanyEmployee: true,
    });
    expect(updatedEmp.isCompanyEmployee).toBe(true);
    expect(updatedEmp.name).toBe('Lin Internal');

    await service.deleteEmployee('F-101', createdEmp.id);
    const remainingEmployees = await service.getEmployeesByFactory('F-101');
    expect(remainingEmployees.some((e) => e.id === createdEmp.id)).toBe(false);

    // Fresh service instance still has untouched seed data
    const freshService = createConfiguredFactoryQueryService({ mode: 'mock' });
    const freshLogs = await freshService.getSensorLog('F-101', 'S-101');
    expect(freshLogs.some((l) => l.id === createdLog.id)).toBe(false);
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
    const service = createApiFactoryQueryService(
      createApiClient(createFetchTransport({
        baseUrl: 'https://api.example.com',
        fetchImpl: fetchMock,
      })),
      { sourceLabel: 'Live API', isSampleData: false },
    );

    const anomaly = await service.updateAnomaly('F-101', 'S-101', 'ANM-101', {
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
});
