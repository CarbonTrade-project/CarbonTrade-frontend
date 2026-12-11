import type { EmployeeMembershipStore } from '../model/membershipStore';
import {
  createSampleQueryService,
  DEFAULT_SAMPLE_DATASET,
  type SampleDataset,
} from './sampleDataService';
import type { ApiRequest, ApiResponse, ApiTransport } from '../api/apiClient';
import {
  toAnomalyRecordDto,
  toEmployeeRecordDto,
  toExchangeDetailsDto,
  toFactorySummaryDto,
  toSaleRecordDto,
  toSensorDetailsDto,
  toSensorLogEntryDto,
  type CreateAnomalyRequestDto,
  type CreateFactoryRequestDto,
  type CreateEmployeeRequestDto,
  type CreateSensorLogRequestDto,
  type CreateSensorRequestDto,
  type UpdateAnomalyRequestDto,
  type UpdateEmployeeRequestDto,
  type UpdateSensorLogRequestDto,
  type UpdateSensorRequestDto,
} from '../api/apiDtos';
import { API_ROUTE_TEMPLATES, matchRouteTemplate } from '../api/apiRoutes';

export interface MockApiTransportOptions {
  readonly delayMs?: number;
  readonly membershipStore?: EmployeeMembershipStore;
}

function okResponse(data: unknown, status = 200): ApiResponse {
  return { status, ok: true, data };
}

function noContentResponse(): ApiResponse {
  return { status: 204, ok: true, data: null };
}

function errorResponse(status: number, code: string, message: string): ApiResponse {
  return {
    status,
    ok: false,
    data: { code, message },
  };
}

function notFoundResponse(message: string): ApiResponse {
  return errorResponse(404, 'NOT_FOUND', message);
}

function methodNotAllowedResponse(request: ApiRequest): ApiResponse {
  return errorResponse(
    405,
    'METHOD_NOT_ALLOWED',
    `路徑「${request.path}」不支援 ${request.method} 方法。`,
  );
}

function mapMutationError(error: unknown): ApiResponse {
  const message =
    error instanceof Error ? error.message : 'Mutation request failed.';
  if (/does not exist|找不到|不存在/i.test(message)) {
    return notFoundResponse(message);
  }
  return errorResponse(400, 'BAD_REQUEST', message);
}

/**
 * In-memory mock API transport that matches incoming requests against API_ROUTE_TEMPLATES
 * and returns snake_case DTO payloads matching docs/api-contract.md.
 */
export function createMockApiTransport(
  dataset: SampleDataset = DEFAULT_SAMPLE_DATASET,
  options: MockApiTransportOptions = {},
): ApiTransport {
  const sampleService = createSampleQueryService(dataset, {
    delayMs: options.delayMs ?? 0,
    membershipStore: options.membershipStore,
  });

  return async (request: ApiRequest): Promise<ApiResponse> => {
    try {
      if (matchRouteTemplate(API_ROUTE_TEMPLATES.factoriesList, request.path)) {
        if (request.method === 'POST') {
          const body = request.body as CreateFactoryRequestDto;
          const factory = await sampleService.createFactory(body);
          return okResponse(toFactorySummaryDto(factory), 201);
        }
        if (request.method !== 'GET') {
          return methodNotAllowedResponse(request);
        }
        const factories = await sampleService.listFactories();
        return okResponse({ items: factories.map(toFactorySummaryDto) });
      }

      const factoryDetailParams = matchRouteTemplate(
        API_ROUTE_TEMPLATES.factoryDetail,
        request.path,
      );
      if (factoryDetailParams) {
        if (request.method !== 'GET') {
          return methodNotAllowedResponse(request);
        }
        const factory = await sampleService.getFactoryById(
          factoryDetailParams.factoryId,
        );
        if (!factory) {
          return notFoundResponse(
            `找不到工廠「${factoryDetailParams.factoryId}」。`,
          );
        }
        return okResponse(toFactorySummaryDto(factory));
      }

      const factorySalesParams = matchRouteTemplate(
        API_ROUTE_TEMPLATES.factorySales,
        request.path,
      );
      if (factorySalesParams) {
        if (request.method !== 'GET') {
          return methodNotAllowedResponse(request);
        }
        const sales = await sampleService.getSaleRecordsByFactory(
          factorySalesParams.factoryId,
        );
        return okResponse({ items: sales.map(toSaleRecordDto) });
      }

      const exchangeParams = matchRouteTemplate(
        API_ROUTE_TEMPLATES.exchangeDetail,
        request.path,
      );
      if (exchangeParams) {
        if (request.method !== 'GET') {
          return methodNotAllowedResponse(request);
        }
        const exchange = await sampleService.getExchangeById(
          exchangeParams.exchangeId,
        );
        if (!exchange) {
          return notFoundResponse(
            `找不到交易所「${exchangeParams.exchangeId}」。`,
          );
        }
        return okResponse(toExchangeDetailsDto(exchange));
      }

      const factorySensorsParams = matchRouteTemplate(
        API_ROUTE_TEMPLATES.factorySensors,
        request.path,
      );
      if (factorySensorsParams) {
        if (request.method === 'GET') {
          const sensors = await sampleService.getSensorsByFactory(
            factorySensorsParams.factoryId,
          );
          return okResponse({ items: sensors.map(toSensorDetailsDto) });
        }
        if (request.method === 'POST') {
          const body = (request.body ?? {}) as Partial<CreateSensorRequestDto>;
          const created = await sampleService.createSensor(
            factorySensorsParams.factoryId,
            {
              id: body.sensor_id ?? '',
              manufacturer: body.manufacturer ?? '',
              model: body.model ?? '',
              measurementRange: body.measurement_range ?? '',
              notes: body.notes ?? '',
            },
          );
          return okResponse(toSensorDetailsDto(created), 201);
        }
        return methodNotAllowedResponse(request);
      }

      const sensorDetailParams = matchRouteTemplate(
        API_ROUTE_TEMPLATES.factorySensorDetail,
        request.path,
      );
      if (sensorDetailParams) {
        if (request.method === 'GET') {
          const sensor = await sampleService.getSensorById(
            sensorDetailParams.factoryId,
            sensorDetailParams.sensorId,
          );
          if (!sensor) {
            return notFoundResponse(
              `工廠「${sensorDetailParams.factoryId}」找不到感測器「${sensorDetailParams.sensorId}」。`,
            );
          }
          return okResponse(toSensorDetailsDto(sensor));
        }
        if (request.method === 'PATCH') {
          const body = (request.body ?? {}) as Partial<UpdateSensorRequestDto>;
          const updated = await sampleService.updateSensor(
            sensorDetailParams.factoryId,
            sensorDetailParams.sensorId,
            {
              manufacturer: body.manufacturer ?? '',
              model: body.model ?? '',
              measurementRange: body.measurement_range ?? '',
              notes: body.notes ?? '',
            },
          );
          return okResponse(toSensorDetailsDto(updated));
        }
        if (request.method === 'DELETE') {
          await sampleService.deleteSensor(
            sensorDetailParams.factoryId,
            sensorDetailParams.sensorId,
          );
          return noContentResponse();
        }
        return methodNotAllowedResponse(request);
      }

      const sensorLogsParams = matchRouteTemplate(
        API_ROUTE_TEMPLATES.factorySensorLogs,
        request.path,
      );
      if (sensorLogsParams) {
        if (request.method === 'GET') {
          const entries = await sampleService.getSensorLog(
            sensorLogsParams.factoryId,
            sensorLogsParams.sensorId,
          );
          return okResponse({ items: entries.map(toSensorLogEntryDto) });
        }
        if (request.method === 'POST') {
          const body = (request.body ?? {}) as Partial<CreateSensorLogRequestDto>;
          const created = await sampleService.createSensorLog(
            sensorLogsParams.factoryId,
            sensorLogsParams.sensorId,
            {
              timestamp: body.timestamp ?? '',
              text: body.text ?? '',
            },
          );
          return okResponse(toSensorLogEntryDto(created), 201);
        }
        return methodNotAllowedResponse(request);
      }

      const sensorLogDetailParams = matchRouteTemplate(
        API_ROUTE_TEMPLATES.factorySensorLogDetail,
        request.path,
      );
      if (sensorLogDetailParams) {
        if (request.method === 'PATCH') {
          const body = (request.body ?? {}) as Partial<UpdateSensorLogRequestDto>;
          const updated = await sampleService.updateSensorLog(
            sensorLogDetailParams.factoryId,
            sensorLogDetailParams.sensorId,
            sensorLogDetailParams.logId,
            {
              timestamp: body.timestamp ?? '',
              text: body.text ?? '',
            },
          );
          return okResponse(toSensorLogEntryDto(updated));
        }
        return methodNotAllowedResponse(request);
      }

      const sensorAnomaliesParams = matchRouteTemplate(
        API_ROUTE_TEMPLATES.factorySensorAnomalies,
        request.path,
      );
      if (sensorAnomaliesParams) {
        if (request.method === 'GET') {
          const items = await sampleService.getAnomaliesBySensor(
            sensorAnomaliesParams.factoryId,
            sensorAnomaliesParams.sensorId,
          );
          return okResponse({ items: items.map(toAnomalyRecordDto) });
        }
        if (request.method === 'POST') {
          const body = (request.body ?? {}) as Partial<CreateAnomalyRequestDto>;
          const created = await sampleService.createAnomaly(
            sensorAnomaliesParams.factoryId,
            sensorAnomaliesParams.sensorId,
            {
              type: body.type ?? '',
              description: body.description ?? '',
              logIds: body.log_ids ?? [],
              handlerEmployeeIds: body.handler_employee_ids,
            },
          );
          return okResponse(toAnomalyRecordDto(created), 201);
        }
        return methodNotAllowedResponse(request);
      }

      const sensorAnomalyDetailParams = matchRouteTemplate(
        API_ROUTE_TEMPLATES.factorySensorAnomalyDetail,
        request.path,
      );
      if (sensorAnomalyDetailParams) {
        if (request.method === 'PATCH') {
          const body = (request.body ?? {}) as Partial<UpdateAnomalyRequestDto>;
          const updated = await sampleService.updateAnomaly(
            sensorAnomalyDetailParams.factoryId,
            sensorAnomalyDetailParams.sensorId,
            sensorAnomalyDetailParams.anomalyId,
            {
              type: body.type,
              description: body.description,
              resolutionStatus:
                body.handling_status === 1
                  ? 'resolved'
                  : body.handling_status === 0
                    ? 'unresolved'
                    : undefined,
              logIds: body.log_ids,
              handlerEmployeeIds: body.handler_employee_ids,
            },
          );
          return okResponse(toAnomalyRecordDto(updated));
        }
        return methodNotAllowedResponse(request);
      }

      const employeesParams = matchRouteTemplate(
        API_ROUTE_TEMPLATES.factoryEmployees,
        request.path,
      );
      if (employeesParams) {
        if (request.method === 'GET') {
          const employees = await sampleService.getEmployeesByFactory(
            employeesParams.factoryId,
          );
          return okResponse({ items: employees.map(toEmployeeRecordDto) });
        }
        if (request.method === 'POST') {
          const body = (request.body ?? {}) as Partial<CreateEmployeeRequestDto>;
          const created = await sampleService.createEmployee(
            employeesParams.factoryId,
            {
              id: body.employee_id,
              name: body.name ?? '',
              jobTitle: body.job_title ?? '',
              telephone: body.telephone ?? '',
              isCompanyEmployee: body.is_company_employee ?? true,
            },
          );
          return okResponse(toEmployeeRecordDto(created), 201);
        }
        return methodNotAllowedResponse(request);
      }

      const employeeDetailParams = matchRouteTemplate(
        API_ROUTE_TEMPLATES.factoryEmployeeDetail,
        request.path,
      );
      if (employeeDetailParams) {
        if (request.method === 'PATCH') {
          const body = (request.body ?? {}) as Partial<UpdateEmployeeRequestDto>;
          const updated = await sampleService.updateEmployee(
            employeeDetailParams.factoryId,
            employeeDetailParams.employeeId,
            {
              name: body.name ?? '',
              jobTitle: body.job_title ?? '',
              telephone: body.telephone ?? '',
              isCompanyEmployee: body.is_company_employee ?? true,
            },
          );
          return okResponse(toEmployeeRecordDto(updated));
        }
        if (request.method === 'DELETE') {
          await sampleService.deleteEmployee(
            employeeDetailParams.factoryId,
            employeeDetailParams.employeeId,
          );
          return noContentResponse();
        }
        return methodNotAllowedResponse(request);
      }

      return notFoundResponse(`找不到模擬 API 路徑「${request.path}」。`);
    } catch (error) {
      return mapMutationError(error);
    }
  };
}
