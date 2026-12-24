import type {
  CreateSensorInput,
  CreateSensorLogInput,
  SensorDetails,
  SensorLogEntry,
  UpdateSensorInput,
  UpdateSensorLogInput,
} from '../../model/types';
import type { ApiClient } from '../apiClient';
import { isNotFoundError } from '../apiError';
import { API_ROUTES } from '../apiRoutes';
import {
  SensorCodec,
  SensorLogCodec,
  type ListResponseDto,
  type SensorDetailsDto,
  type SensorLogEntryDto,
} from '../dtos';

export async function getSensorsByFactory(
  client: ApiClient,
  factoryId: string,
  query?: string,
): Promise<readonly SensorDetails[]> {
  try {
    const response = await client.get<ListResponseDto<SensorDetailsDto>>(
      API_ROUTES.factories.sensors(factoryId, query),
    );
    return response.items.map(SensorCodec.fromApi);
  } catch (error) {
    if (isNotFoundError(error)) return [];
    throw error;
  }
}

export async function getSensorById(
  client: ApiClient,
  factoryId: string,
  sensorId: string,
): Promise<SensorDetails | null> {
  try {
    const dto = await client.get<SensorDetailsDto>(
      API_ROUTES.factories.sensorDetail(factoryId, sensorId),
    );
    return SensorCodec.fromApi(dto);
  } catch (error) {
    if (isNotFoundError(error)) return null;
    throw error;
  }
}

export async function createSensor(
  client: ApiClient,
  factoryId: string,
  input: CreateSensorInput,
): Promise<SensorDetails> {
  const dto = await client.post<SensorDetailsDto>(
    API_ROUTES.factories.sensors(factoryId),
    SensorCodec.toCreate(input),
  );
  return SensorCodec.fromApi(dto);
}

export async function updateSensor(
  client: ApiClient,
  factoryId: string,
  sensorId: string,
  input: UpdateSensorInput,
): Promise<SensorDetails> {
  const dto = await client.patch<SensorDetailsDto>(
    API_ROUTES.factories.sensorDetail(factoryId, sensorId),
    SensorCodec.toUpdate(input),
  );
  return SensorCodec.fromApi(dto);
}

export async function deleteSensor(
  client: ApiClient,
  factoryId: string,
  sensorId: string,
): Promise<void> {
  await client.delete(API_ROUTES.factories.sensorDetail(factoryId, sensorId));
}

export async function getSensorLog(
  client: ApiClient,
  factoryId: string,
  sensorId: string,
): Promise<readonly SensorLogEntry[]> {
  try {
    const response = await client.get<ListResponseDto<SensorLogEntryDto>>(
      API_ROUTES.factories.sensorLogs(factoryId, sensorId),
    );
    return response.items.map(SensorLogCodec.fromApi);
  } catch (error) {
    if (isNotFoundError(error)) return [];
    throw error;
  }
}

export async function createSensorLog(
  client: ApiClient,
  factoryId: string,
  sensorId: string,
  input: CreateSensorLogInput,
): Promise<SensorLogEntry> {
  const dto = await client.post<SensorLogEntryDto>(
    API_ROUTES.factories.sensorLogs(factoryId, sensorId),
    SensorLogCodec.toCreate(input),
  );
  return SensorLogCodec.fromApi(dto);
}

export async function updateSensorLog(
  client: ApiClient,
  factoryId: string,
  sensorId: string,
  logId: string,
  input: UpdateSensorLogInput,
): Promise<SensorLogEntry> {
  const dto = await client.patch<SensorLogEntryDto>(
    API_ROUTES.factories.sensorLogDetail(factoryId, sensorId, logId),
    SensorLogCodec.toUpdate(input),
  );
  return SensorLogCodec.fromApi(dto);
}


export async function getSensorLogById(
  client: ApiClient,
  factoryId: string,
  sensorId: string,
  logId: string,
): Promise<SensorLogEntry | null> {
  try {
    const dto = await client.get<SensorLogEntryDto>(
      API_ROUTES.factories.sensorLogDetail(factoryId, sensorId, logId),
    );
    return SensorLogCodec.fromApi(dto);
  } catch (error) {
    if (isNotFoundError(error)) return null;
    throw error;
  }
}