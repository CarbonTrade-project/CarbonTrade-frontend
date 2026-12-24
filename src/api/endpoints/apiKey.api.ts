import type { ApiClient } from '../apiClient';
import { isNotFoundError } from '../apiError';
import { API_ROUTES } from '../apiRoutes';
import {
  ApiKeyCodec,
  type ApiKeyDto,
  type ApiKeyRecord,
  type ListResponseDto,
} from '../dtos';

export async function listFactoryApiKeys(
  client: ApiClient,
  factoryId: string,
): Promise<readonly ApiKeyRecord[]> {
  try {
    const response = await client.get<ListResponseDto<ApiKeyDto>>(
      API_ROUTES.factories.apiKeys(factoryId),
    );
    return response.items.map(ApiKeyCodec.fromApi);
  } catch (error) {
    if (isNotFoundError(error)) return [];
    throw error;
  }
}

export async function createFactoryApiKey(
  client: ApiClient,
  factoryId: string,
  name: string,
): Promise<ApiKeyRecord> {
  const dto = await client.post<ApiKeyDto>(
    API_ROUTES.factories.apiKeys(factoryId),
    ApiKeyCodec.toCreate(name),
  );
  return ApiKeyCodec.fromApi(dto);
}

export async function deleteFactoryApiKey(
  client: ApiClient,
  factoryId: string,
  keyId: number,
): Promise<void> {
  await client.delete(API_ROUTES.factories.apiKeyDetail(factoryId, keyId));
}
