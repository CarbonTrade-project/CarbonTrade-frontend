import type { EmployeeMembershipStore } from '../model/membershipStore';
import {
  createSampleQueryService,
  DEFAULT_SAMPLE_DATASET,
  type SampleDataset,
} from '../model/sampleDataSource';
import type { ApiRequest, ApiResponse, ApiTransport } from './apiClient';
import {
  toEmployeeRecordDto,
  toExchangeDetailsDto,
  toFactorySummaryDto,
  toSaleRecordDto,
  toSensorDetailsDto,
  toSensorLogEntryDto,
} from './apiDtos';
import { API_ROUTE_TEMPLATES, matchRouteTemplate } from './apiRoutes';

export interface MockApiTransportOptions {
  readonly delayMs?: number;
  readonly membershipStore?: EmployeeMembershipStore;
}

function okResponse(data: unknown): ApiResponse {
  return { status: 200, ok: true, data };
}

function notFoundResponse(message: string): ApiResponse {
  return {
    status: 404,
    ok: false,
    data: {
      code: 'NOT_FOUND',
      message,
    },
  };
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
    if (request.method !== 'GET') {
      return {
        status: 405,
        ok: false,
        data: {
          code: 'METHOD_NOT_ALLOWED',
          message: `Method ${request.method} is not supported for ${request.path}.`,
        },
      };
    }

    if (matchRouteTemplate(API_ROUTE_TEMPLATES.factoriesList, request.path)) {
      const factories = await sampleService.listFactories();
      return okResponse({ items: factories.map(toFactorySummaryDto) });
    }

    const factoryDetailParams = matchRouteTemplate(
      API_ROUTE_TEMPLATES.factoryDetail,
      request.path,
    );
    if (factoryDetailParams) {
      const factory = await sampleService.getFactoryById(
        factoryDetailParams.factoryId,
      );
      if (!factory) {
        return notFoundResponse(
          `Factory "${factoryDetailParams.factoryId}" does not exist.`,
        );
      }
      return okResponse(toFactorySummaryDto(factory));
    }

    const factorySalesParams = matchRouteTemplate(
      API_ROUTE_TEMPLATES.factorySales,
      request.path,
    );
    if (factorySalesParams) {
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
      const exchange = await sampleService.getExchangeById(
        exchangeParams.exchangeId,
      );
      if (!exchange) {
        return notFoundResponse(
          `Exchange "${exchangeParams.exchangeId}" does not exist.`,
        );
      }
      return okResponse(toExchangeDetailsDto(exchange));
    }

    const factorySensorsParams = matchRouteTemplate(
      API_ROUTE_TEMPLATES.factorySensors,
      request.path,
    );
    if (factorySensorsParams) {
      const sensors = await sampleService.getSensorsByFactory(
        factorySensorsParams.factoryId,
      );
      return okResponse({ items: sensors.map(toSensorDetailsDto) });
    }

    const sensorDetailParams = matchRouteTemplate(
      API_ROUTE_TEMPLATES.factorySensorDetail,
      request.path,
    );
    if (sensorDetailParams) {
      const sensor = await sampleService.getSensorById(
        sensorDetailParams.factoryId,
        sensorDetailParams.sensorId,
      );
      if (!sensor) {
        return notFoundResponse(
          `Sensor "${sensorDetailParams.sensorId}" does not exist at factory "${sensorDetailParams.factoryId}".`,
        );
      }
      return okResponse(toSensorDetailsDto(sensor));
    }

    const sensorLogsParams = matchRouteTemplate(
      API_ROUTE_TEMPLATES.factorySensorLogs,
      request.path,
    );
    if (sensorLogsParams) {
      const entries = await sampleService.getSensorLog(
        sensorLogsParams.factoryId,
        sensorLogsParams.sensorId,
      );
      return okResponse({ items: entries.map(toSensorLogEntryDto) });
    }

    const employeesParams = matchRouteTemplate(
      API_ROUTE_TEMPLATES.factoryEmployees,
      request.path,
    );
    if (employeesParams) {
      const employees = await sampleService.getEmployeesByFactory(
        employeesParams.factoryId,
      );
      return okResponse({ items: employees.map(toEmployeeRecordDto) });
    }

    return notFoundResponse(`No mock API route matches "${request.path}".`);
  };
}
