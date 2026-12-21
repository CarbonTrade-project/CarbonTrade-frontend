import type {
  CreateFactoryInput,
  FactorySummary,
  UpdateFactoryInput,
} from '../../model/types';
import type { ApiClient } from '../apiClient';
import { isNotFoundError } from '../apiError';
import { API_ROUTES } from '../apiRoutes';
import { FactoryCodec, type FactorySummaryDto, type ListResponseDto } from '../dtos';

export async function listFactories(
  client: ApiClient,
): Promise<readonly FactorySummary[]> {
  const response = await client.get<ListResponseDto<FactorySummaryDto>>(
    API_ROUTES.factories.list(),
  );
  return response.items.map(FactoryCodec.fromApi);
}

export async function searchFactoriesByName(
  client: ApiClient,
  name: string,
): Promise<readonly FactorySummary[]> {
  const trimmed = name.trim();
  if (!trimmed) return [];
  const response = await client.get<ListResponseDto<FactorySummaryDto>>(
    API_ROUTES.factories.searchByName(trimmed),
  );
  return response.items.map(FactoryCodec.fromApi);
}

export async function getFactoryById(
  client: ApiClient,
  factoryId: string,
): Promise<FactorySummary | null> {
  try {
    const dto = await client.get<FactorySummaryDto>(
      API_ROUTES.factories.detail(factoryId),
    );
    return FactoryCodec.fromApi(dto);
  } catch (error) {
    if (isNotFoundError(error)) return null;
    throw error;
  }
}

export async function createFactory(
  client: ApiClient,
  input: CreateFactoryInput,
): Promise<FactorySummary> {
  const dto = await client.post<FactorySummaryDto>(
    API_ROUTES.factories.list(),
    FactoryCodec.toCreate(input),
  );
  return FactoryCodec.fromApi(dto);
}

export async function updateFactory(
  client: ApiClient,
  factoryId: string,
  input: UpdateFactoryInput,
): Promise<FactorySummary> {
  const dto = await client.patch<FactorySummaryDto>(
    API_ROUTES.factories.detail(factoryId),
    FactoryCodec.toUpdate(input),
  );
  return FactoryCodec.fromApi(dto);
}
