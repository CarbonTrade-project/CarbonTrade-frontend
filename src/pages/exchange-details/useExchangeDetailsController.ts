import { useAsyncQuery } from '../../controller/useAsyncQuery';
import { useQueryService } from '../../model/queryServiceContext';
import type { ExchangeDetails, FactorySummary, QueryState } from '../../model/types';

export interface ExchangeDetailsPageData {
  readonly exchange: ExchangeDetails;
  readonly factory: FactorySummary | null;
}

export function useExchangeDetailsController(
  factoryId: string,
  exchangeId: string,
): QueryState<ExchangeDetailsPageData> {
  const queryService = useQueryService();

  return useAsyncQuery<ExchangeDetailsPageData>(
    queryService,
    `exchange-details:${factoryId}:${exchangeId}`,
    async () => {
      const [exchange, factory] = await Promise.all([
        queryService.getExchangeById(exchangeId),
        queryService.getFactoryById(factoryId),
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
