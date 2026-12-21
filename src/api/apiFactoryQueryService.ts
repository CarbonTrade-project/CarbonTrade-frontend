import type { FactoryQueryService } from '../model/queryInterface';
import type {
  AnomalyRecord,
  CreateFactoryInput,
  CreateAnomalyInput,
  CreateEmployeeInput,
  CreateSensorInput,
  CreateSensorLogInput,
  EmployeeRecord,
  ExchangeDetails,
  FactorySummary,
  SaleRecord,
  SensorDetails,
  SensorLogEntry,
  UpdateAnomalyInput,
  UpdateEmployeeInput,
  UpdateSensorInput,
  UpdateSensorLogInput,
} from '../model/types';
import type { ApiClient } from './apiClient';
import {
  mapAnomalyRecordDto,
  mapEmployeeRecordDto,
  mapExchangeDetailsDto,
  mapFactorySummaryDto,
  mapSaleRecordDto,
  mapSensorDetailsDto,
  mapSensorLogEntryDto,
  toCreateAnomalyRequestDto,
  toCreateFactoryRequestDto,
  toCreateEmployeeRequestDto,
  toCreateSensorLogRequestDto,
  toCreateSensorRequestDto,
  toUpdateAnomalyRequestDto,
  toUpdateEmployeeRequestDto,
  toUpdateSensorLogRequestDto,
  toUpdateSensorRequestDto,
  type AnomalyRecordDto,
  type EmployeeRecordDto,
  type ExchangeDetailsDto,
  type FactorySummaryDto,
  type ListResponseDto,
  type SaleRecordDto,
  type SensorDetailsDto,
  type SensorLogEntryDto,
} from './apiDtos';
import { isNotFoundError } from './apiError';
import { API_ROUTES } from './apiRoutes';

export interface ApiFactoryQueryServiceOptions {
  readonly sourceLabel?: string;
}

export function createApiFactoryQueryService(
  apiClient: ApiClient,
  options: ApiFactoryQueryServiceOptions = {},
): FactoryQueryService {
  const {
    sourceLabel = '正式 API',
  } = options;

  return {
    sourceLabel,
    async listFactories(): Promise<readonly FactorySummary[]> {
      const response = await apiClient.get<ListResponseDto<FactorySummaryDto>>(
        API_ROUTES.factories.list(),
      );
      return response.items.map(mapFactorySummaryDto);
    },

    async searchFactoriesByName(name: string): Promise<readonly FactorySummary[]> {
      const trimmed = name.trim();
      if (!trimmed) {
        return [];
      }
      const response = await apiClient.get<ListResponseDto<FactorySummaryDto>>(
        API_ROUTES.factories.searchByName(trimmed),
      );
      return response.items.map(mapFactorySummaryDto);
    },

    async createFactory(input: CreateFactoryInput): Promise<FactorySummary> {
      const dto = await apiClient.post<FactorySummaryDto>(
        API_ROUTES.factories.list(),
        toCreateFactoryRequestDto(input),
      );
      return mapFactorySummaryDto(dto);
    },

    async getFactoryById(factoryId: string): Promise<FactorySummary | null> {
      try {
        const dto = await apiClient.get<FactorySummaryDto>(
          API_ROUTES.factories.detail(factoryId),
        );
        return mapFactorySummaryDto(dto);
      } catch (error) {
        if (isNotFoundError(error)) {
          return null;
        }
        throw error;
      }
    },

    async getSaleRecordsByFactory(
      factoryId: string,
    ): Promise<readonly SaleRecord[]> {
      try {
        const response = await apiClient.get<ListResponseDto<SaleRecordDto>>(
          API_ROUTES.factories.sales(factoryId),
        );
        return response.items.map(mapSaleRecordDto);
      } catch (error) {
        if (isNotFoundError(error)) {
          return [];
        }
        throw error;
      }
    },

    async getExchangeById(exchangeId: string): Promise<ExchangeDetails | null> {
      try {
        const dto = await apiClient.get<ExchangeDetailsDto>(
          API_ROUTES.exchanges.detail(exchangeId),
        );
        return mapExchangeDetailsDto(dto);
      } catch (error) {
        if (isNotFoundError(error)) {
          return null;
        }
        throw error;
      }
    },

    async getSensorsByFactory(
      factoryId: string,
    ): Promise<readonly SensorDetails[]> {
      try {
        const response = await apiClient.get<ListResponseDto<SensorDetailsDto>>(
          API_ROUTES.factories.sensors(factoryId),
        );
        return response.items.map(mapSensorDetailsDto);
      } catch (error) {
        if (isNotFoundError(error)) {
          return [];
        }
        throw error;
      }
    },

    async getSensorById(
      factoryId: string,
      sensorId: string,
    ): Promise<SensorDetails | null> {
      try {
        const dto = await apiClient.get<SensorDetailsDto>(
          API_ROUTES.factories.sensorDetail(factoryId, sensorId),
        );
        return mapSensorDetailsDto(dto);
      } catch (error) {
        if (isNotFoundError(error)) {
          return null;
        }
        throw error;
      }
    },

    async getSensorLog(
      factoryId: string,
      sensorId: string,
    ): Promise<readonly SensorLogEntry[]> {
      try {
        const response = await apiClient.get<ListResponseDto<SensorLogEntryDto>>(
          API_ROUTES.factories.sensorLogs(factoryId, sensorId),
        );
        return response.items.map(mapSensorLogEntryDto);
      } catch (error) {
        if (isNotFoundError(error)) {
          return [];
        }
        throw error;
      }
    },

    async getAnomaliesBySensor(
      factoryId: string,
      sensorId: string,
    ): Promise<readonly AnomalyRecord[]> {
      try {
        const response = await apiClient.get<ListResponseDto<AnomalyRecordDto>>(
          API_ROUTES.factories.sensorAnomalies(factoryId, sensorId),
        );
        return response.items.map(mapAnomalyRecordDto);
      } catch (error) {
        if (isNotFoundError(error)) {
          return [];
        }
        throw error;
      }
    },

    async getEmployeesByFactory(
      factoryId: string,
    ): Promise<readonly EmployeeRecord[]> {
      try {
        const response = await apiClient.get<ListResponseDto<EmployeeRecordDto>>(
          API_ROUTES.factories.employees(factoryId),
        );
        return response.items.map(mapEmployeeRecordDto);
      } catch (error) {
        if (isNotFoundError(error)) {
          return [];
        }
        throw error;
      }
    },

    async createSensor(
      factoryId: string,
      input: CreateSensorInput,
    ): Promise<SensorDetails> {
      const dto = await apiClient.post<SensorDetailsDto>(
        API_ROUTES.factories.sensors(factoryId),
        toCreateSensorRequestDto(input),
      );
      return mapSensorDetailsDto(dto);
    },

    async updateSensor(
      factoryId: string,
      sensorId: string,
      input: UpdateSensorInput,
    ): Promise<SensorDetails> {
      const dto = await apiClient.patch<SensorDetailsDto>(
        API_ROUTES.factories.sensorDetail(factoryId, sensorId),
        toUpdateSensorRequestDto(input),
      );
      return mapSensorDetailsDto(dto);
    },

    async deleteSensor(factoryId: string, sensorId: string): Promise<void> {
      await apiClient.delete(
        API_ROUTES.factories.sensorDetail(factoryId, sensorId),
      );
    },

    async createSensorLog(
      factoryId: string,
      sensorId: string,
      input: CreateSensorLogInput,
    ): Promise<SensorLogEntry> {
      const dto = await apiClient.post<SensorLogEntryDto>(
        API_ROUTES.factories.sensorLogs(factoryId, sensorId),
        toCreateSensorLogRequestDto(input),
      );
      return mapSensorLogEntryDto(dto);
    },

    async updateSensorLog(
      factoryId: string,
      sensorId: string,
      logId: string,
      input: UpdateSensorLogInput,
    ): Promise<SensorLogEntry> {
      const dto = await apiClient.patch<SensorLogEntryDto>(
        API_ROUTES.factories.sensorLogDetail(factoryId, sensorId, logId),
        toUpdateSensorLogRequestDto(input),
      );
      return mapSensorLogEntryDto(dto);
    },

    async createAnomaly(
      factoryId: string,
      sensorId: string,
      input: CreateAnomalyInput,
    ): Promise<AnomalyRecord> {
      const dto = await apiClient.post<AnomalyRecordDto>(
        API_ROUTES.factories.sensorAnomalies(factoryId, sensorId),
        toCreateAnomalyRequestDto(input),
      );
      return mapAnomalyRecordDto(dto);
    },

    async updateAnomaly(
      factoryId: string,
      sensorId: string,
      anomalyId: string,
      input: UpdateAnomalyInput,
    ): Promise<AnomalyRecord> {
      const dto = await apiClient.patch<AnomalyRecordDto>(
        API_ROUTES.factories.sensorAnomalyDetail(
          factoryId,
          sensorId,
          anomalyId,
        ),
        toUpdateAnomalyRequestDto(input),
      );
      return mapAnomalyRecordDto(dto);
    },

    async createEmployee(
      factoryId: string,
      input: CreateEmployeeInput,
    ): Promise<EmployeeRecord> {
      const dto = await apiClient.post<EmployeeRecordDto>(
        API_ROUTES.factories.employees(factoryId),
        toCreateEmployeeRequestDto(input),
      );
      return mapEmployeeRecordDto(dto);
    },

    async updateEmployee(
      factoryId: string,
      employeeId: string,
      input: UpdateEmployeeInput,
    ): Promise<EmployeeRecord> {
      const dto = await apiClient.patch<EmployeeRecordDto>(
        API_ROUTES.factories.employeeDetail(factoryId, employeeId),
        toUpdateEmployeeRequestDto(input),
      );
      return mapEmployeeRecordDto(dto);
    },

    async deleteEmployee(
      factoryId: string,
      employeeId: string,
    ): Promise<void> {
      await apiClient.delete(
        API_ROUTES.factories.employeeDetail(factoryId, employeeId),
      );
    },
  };
}
