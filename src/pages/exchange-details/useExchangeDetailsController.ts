import { useApiClient } from '../../api/apiClientContext';
import { getFactoryById } from '../../api/endpoints/factory.api';
import { getExchangeById } from '../../api/endpoints/trading.api';
import { useAsyncQuery } from '../../controller/useAsyncQuery';
import type { ExchangeDetails, FactorySummary, QueryState } from '../../model/types';

export interface ExchangeDetailsPageData {
  readonly exchange: ExchangeDetails;
  readonly factory: FactorySummary | null;
}

export function useExchangeDetailsController(
  factoryId: string,
  exchangeId: string,
): QueryState<ExchangeDetailsPageData> {
  const client = useApiClient();

  return useAsyncQuery<ExchangeDetailsPageData>(
    client,
    `exchange-details:${factoryId}:${exchangeId}`,
    async () => {
      const [exchange, factory] = await Promise.all([
        getExchangeById(client, exchangeId),
        getFactoryById(client, factoryId),
      ]);

      if (!exchange) {
        return {
          status: 'not-found',
          message: `找不到交易所「${exchangeId}」。`,
        };
      }

      return {
        status: 'ready',
        data: { exchange, factory },
      };
    },
  );
}
