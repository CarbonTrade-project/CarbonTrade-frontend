import type {
  AnomalyRecord,
  CreateAnomalyInput,
  UpdateAnomalyInput,
} from '../../model/types';
import type { ApiClient } from '../apiClient';
import { isNotFoundError } from '../apiError';
import { API_ROUTES } from '../apiRoutes';
import { AnomalyCodec, type AnomalyRecordDto, type ListResponseDto } from '../dtos';

export async function getAnomaliesBySensor(
  client: ApiClient,
  factoryId: string,
  sensorId: string,
  query?: string,
): Promise<readonly AnomalyRecord[]> {
  try {
    const response = await client.get<ListResponseDto<AnomalyRecordDto>>(
      API_ROUTES.factories.sensorAnomalies(factoryId, sensorId, query),
    );
    return response.items.map(AnomalyCodec.fromApi);
  } catch (error) {
    if (isNotFoundError(error)) return [];
    throw error;
  }
}

export async function createAnomaly(
  client: ApiClient,
  factoryId: string,
  sensorId: string,
  input: CreateAnomalyInput,
): Promise<AnomalyRecord> {
  const dto = await client.post<AnomalyRecordDto>(
    API_ROUTES.factories.sensorAnomalies(factoryId, sensorId),
    AnomalyCodec.toCreate(input),
  );
  return AnomalyCodec.fromApi(dto);
}

export async function updateAnomaly(
  client: ApiClient,
  factoryId: string,
  sensorId: string,
  anomalyId: string,
  input: UpdateAnomalyInput,
): Promise<AnomalyRecord> {
  const dto = await client.patch<AnomalyRecordDto>(
    API_ROUTES.factories.sensorAnomalyDetail(factoryId, sensorId, anomalyId),
    AnomalyCodec.toUpdate(input),
  );
  return AnomalyCodec.fromApi(dto);
}


export async function getAnomalyById(
  client: ApiClient,
  factoryId: string,
  sensorId: string,
  anomalyId: string,
): Promise<AnomalyRecord | null> {
  try {
    const dto = await client.get<AnomalyRecordDto>(
      API_ROUTES.factories.sensorAnomalyDetail(factoryId, sensorId, anomalyId),
    );
    return AnomalyCodec.fromApi(dto);
  } catch (error) {
    if (isNotFoundError(error)) return null;
    throw error;
  }
}

export async function getAnomaliesByFactory(
  client: ApiClient,
  factoryId: string,
  query?: string,
): Promise<readonly AnomalyRecord[]> {
  try {
    const response = await client.get<ListResponseDto<AnomalyRecordDto>>(
      API_ROUTES.factories.anomalies(factoryId, query),
    );
    return response.items.map(AnomalyCodec.fromApi);
  } catch (error) {
    if (isNotFoundError(error)) return [];
    throw error;
  }
}