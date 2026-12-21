import type { MockRouteTable } from './apiClient';
import type {
  AnomalyRecordDto,
  EmployeeRecordDto,
  SensorDetailsDto,
  SensorLogEntryDto,
} from './dtos';

function createDefaultSensors(factoryId: string): SensorDetailsDto[] {
  return [
    {
      sensor_id: 'S-101',
      factory_id: factoryId,
      manufacturer_model: 'Siemens QPA2062-CO2',
      measurement_range: '0–2,000 ppm 二氧化碳',
      notes: '主排氣管線即時監測點，每季定期校正。',
    },
    {
      sensor_id: 'S-102',
      factory_id: factoryId,
      manufacturer_model: 'Yokogawa TDLS8000',
      measurement_range: '0–5,000 ppm 煙氣濃度',
      notes: '備援感測器，安裝於二號鍋爐出口。',
    },
  ];
}

function createDefaultLogs(sensorId: string): SensorLogEntryDto[] {
  if (sensorId === 'S-102') {
    return [];
  }
  return [
    {
      log_id: `LOG-${sensorId}-1`,
      sensor_id: sensorId,
      timestamp: '2026-12-18 09:15',
      log_type: 'INFO',
      text: '例行零點校正完成，偏移量 +0.2 ppm（正常範圍）。',
    },
    {
      log_id: `LOG-${sensorId}-2`,
      sensor_id: sensorId,
      timestamp: '2026-12-20 14:40',
      log_type: 'WARN',
      text: '偵測到瞬間濃度峰值 1,840 ppm，已觸發異常通報。',
    },
  ];
}

function createDefaultAnomalies(
  factoryId: string,
  sensorId: string,
): AnomalyRecordDto[] {
  if (sensorId !== 'S-101') {
    return [];
  }
  return [
    {
      anomaly_id: 'ANM-101',
      factory_id: factoryId,
      sensor_id: sensorId,
      type: '濃度超標警示',
      description: '排氣管線瞬間濃度達到 1,840 ppm，超過預設警戒值 1,500 ppm。',
      handling_status: 0,
      log_ids: [`LOG-${sensorId}-2`],
      handler_employee_ids: ['EMP-001'],
    },
    {
      anomaly_id: 'ANM-102',
      factory_id: factoryId,
      sensor_id: sensorId,
      type: '校正偏移',
      description: '例行檢查發現零點偏移 +1.4 ppm，重新校正後已恢復正常。',
      handling_status: 1,
      log_ids: [`LOG-${sensorId}-1`],
      handler_employee_ids: ['EMP-002'],
    },
  ];
}

function createDefaultEmployees(factoryId: string): EmployeeRecordDto[] {
  return [
    {
      employee_id: 'EMP-001',
      factory_id: factoryId,
      name: '林美華',
      job_title: '環安衛主管',
      telephone: '0912-345-678',
    },
    {
      employee_id: 'EMP-002',
      factory_id: factoryId,
      name: '陳志明',
      job_title: '儀電工程師',
      telephone: '0928-765-432',
    },
  ];
}

/**
 * 局部 Mock 路由表（僅針對後端尚未對齊的端點提供測試資料）。
 * factories / sales / exchanges / auth 均直接走真實後端 API。
 */
function readQueryParam(path: string, key: string): string {
  const queryIndex = path.indexOf('?');
  if (queryIndex < 0) return '';
  return new URLSearchParams(path.slice(queryIndex + 1)).get(key)?.trim().toLowerCase() ?? '';
}

export function createDevMockRoutes(): MockRouteTable {
  const sensorsByFactory = new Map<string, SensorDetailsDto[]>();
  const logsBySensor = new Map<string, SensorLogEntryDto[]>();
  const anomaliesBySensor = new Map<string, AnomalyRecordDto[]>();
  const employeesByFactory = new Map<string, EmployeeRecordDto[]>();

  const getSensors = (factoryId: string): SensorDetailsDto[] => {
    let list = sensorsByFactory.get(factoryId);
    if (!list) {
      list = createDefaultSensors(factoryId);
      sensorsByFactory.set(factoryId, list);
    }
    return list;
  };

  const getLogs = (factoryId: string, sensorId: string): SensorLogEntryDto[] => {
    const key = `${factoryId}:${sensorId}`;
    let list = logsBySensor.get(key);
    if (!list) {
      list = createDefaultLogs(sensorId);
      logsBySensor.set(key, list);
    }
    return list;
  };

  const getAnomalies = (factoryId: string, sensorId: string): AnomalyRecordDto[] => {
    const key = `${factoryId}:${sensorId}`;
    let list = anomaliesBySensor.get(key);
    if (!list) {
      list = createDefaultAnomalies(factoryId, sensorId);
      anomaliesBySensor.set(key, list);
    }
    return list;
  };

  const getEmployees = (factoryId: string): EmployeeRecordDto[] => {
    let list = employeesByFactory.get(factoryId);
    if (!list) {
      list = createDefaultEmployees(factoryId);
      employeesByFactory.set(factoryId, list);
    }
    return list;
  };

  return {
    'GET /api/v1/factories/:factoryId/sensors': ({ params, request }) => {
      const q = readQueryParam(request.path, 'q');
      const items = getSensors(params.factoryId);
      return {
        items: q
          ? items.filter((s) =>
              `${s.sensor_id} ${s.manufacturer_model} ${s.measurement_range} ${s.notes}`
                .toLowerCase()
                .includes(q),
            )
          : [...items],
      };
    },

    'POST /api/v1/factories/:factoryId/sensors': ({ params, request }) => {
      const body = request.body as {
        sensor_id: string;
        manufacturer_model: string;
        measurement_range: string;
        notes: string;
      };
      const list = getSensors(params.factoryId);
      const created: SensorDetailsDto = {
        sensor_id: body.sensor_id,
        factory_id: params.factoryId,
        manufacturer_model: body.manufacturer_model,
        measurement_range: body.measurement_range,
        notes: body.notes ?? '',
      };
      list.push(created);
      return { status: 201, ok: true, data: created };
    },

    'GET /api/v1/factories/:factoryId/sensors/:sensorId': ({ params }) => {
      const found = getSensors(params.factoryId).find(
        (s) => s.sensor_id === params.sensorId,
      );
      if (!found) {
        return {
          status: 404,
          ok: false,
          data: { code: 'NOT_FOUND', message: `找不到感測器「${params.sensorId}」。` },
        };
      }
      return found;
    },

    'PATCH /api/v1/factories/:factoryId/sensors/:sensorId': ({ params, request }) => {
      const list = getSensors(params.factoryId);
      const index = list.findIndex((s) => s.sensor_id === params.sensorId);
      if (index < 0) {
        return {
          status: 404,
          ok: false,
          data: { code: 'NOT_FOUND', message: `找不到感測器「${params.sensorId}」。` },
        };
      }
      const body = request.body as Partial<SensorDetailsDto>;
      const updated: SensorDetailsDto = {
        ...list[index],
        ...(body.manufacturer_model !== undefined
          ? { manufacturer_model: body.manufacturer_model }
          : {}),
        ...(body.measurement_range !== undefined
          ? { measurement_range: body.measurement_range }
          : {}),
        ...(body.notes !== undefined ? { notes: body.notes } : {}),
      };
      list[index] = updated;
      return updated;
    },

    'DELETE /api/v1/factories/:factoryId/sensors/:sensorId': ({ params }) => {
      const list = getSensors(params.factoryId);
      const index = list.findIndex((s) => s.sensor_id === params.sensorId);
      if (index >= 0) {
        list.splice(index, 1);
      }
      return { status: 204, ok: true, data: null };
    },

    'GET /api/v1/factories/:factoryId/sensors/:sensorId/logs': ({ params }) => ({
      items: [...getLogs(params.factoryId, params.sensorId)],
    }),

    'GET /api/v1/factories/:factoryId/sensors/:sensorId/anomalies': ({ params, request }) => {
      const q = readQueryParam(request.path, 'q');
      const items = getAnomalies(params.factoryId, params.sensorId);
      return {
        items: q
          ? items.filter((a) =>
              `${a.anomaly_id} ${a.sensor_id} ${a.type} ${a.description} ${a.updated_by ?? ''}`
                .toLowerCase()
                .includes(q),
            )
          : [...items],
      };
    },

    'PATCH /api/v1/factories/:factoryId/sensors/:sensorId/anomalies/:anomalyId': ({
      params,
      request,
    }) => {
      const list = getAnomalies(params.factoryId, params.sensorId);
      const index = list.findIndex((a) => a.anomaly_id === params.anomalyId);
      if (index < 0) {
        return {
          status: 404,
          ok: false,
          data: { code: 'NOT_FOUND', message: `找不到異常「${params.anomalyId}」。` },
        };
      }
      const body = request.body as Partial<AnomalyRecordDto>;
      const updated: AnomalyRecordDto = {
        ...list[index],
        ...body,
      };
      list[index] = updated;
      return updated;
    },

    'GET /api/v1/factories/:factoryId/employees': ({ params, request }) => {
      const q = readQueryParam(request.path, 'q');
      const items = getEmployees(params.factoryId);
      return {
        items: q
          ? items.filter((e) =>
              `${e.employee_id} ${e.name} ${e.job_title} ${e.telephone}`
                .toLowerCase()
                .includes(q),
            )
          : [...items],
      };
    },

    'PATCH /api/v1/factories/:factoryId/employees/:employeeId': ({
      params,
      request,
    }) => {
      const list = getEmployees(params.factoryId);
      const index = list.findIndex((e) => e.employee_id === params.employeeId);
      if (index < 0) {
        return {
          status: 404,
          ok: false,
          data: { code: 'NOT_FOUND', message: `找不到員工「${params.employeeId}」。` },
        };
      }
      const body = request.body as Partial<EmployeeRecordDto>;
      const updated: EmployeeRecordDto = {
        ...list[index],
        ...body,
      };
      list[index] = updated;
      return updated;
    },

    'DELETE /api/v1/factories/:factoryId/employees/:employeeId': ({ params }) => {
      const list = getEmployees(params.factoryId);
      const index = list.findIndex((e) => e.employee_id === params.employeeId);
      if (index >= 0) {
        list.splice(index, 1);
      }
      return { status: 204, ok: true, data: null };
    },
  };
}
