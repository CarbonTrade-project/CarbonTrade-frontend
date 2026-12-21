import type { ExchangeDetails, SaleRecord } from '../../model/types';
import type { ApiClient } from '../apiClient';
import { isNotFoundError } from '../apiError';
import { API_ROUTES } from '../apiRoutes';
import {
  ExchangeCodec,
  SaleCodec,
  type ExchangeDetailsDto,
  type ListResponseDto,
  type SaleRecordDto,
} from '../dtos';

export async function getSaleRecordsByFactory(
  client: ApiClient,
  factoryId: string,
): Promise<readonly SaleRecord[]> {
  try {
    const response = await client.get<ListResponseDto<SaleRecordDto>>(
      API_ROUTES.factories.sales(factoryId),
    );
    return response.items.map(SaleCodec.fromApi);
  } catch (error) {
    if (isNotFoundError(error)) return [];
    throw error;
  }
}

export async function getExchangeById(
  client: ApiClient,
  exchangeId: string,
): Promise<ExchangeDetails | null> {
  try {
    const dto = await client.get<ExchangeDetailsDto>(
      API_ROUTES.exchanges.detail(exchangeId),
    );
    return ExchangeCodec.fromApi(dto);
  } catch (error) {
    if (isNotFoundError(error)) return null;
    throw error;
  }
}
