import { useAsyncQuery } from '../../controller/useAsyncQuery';
import { useQueryService } from '../../model/queryServiceContext';
import type { FactorySummary, QueryState } from '../../model/types';

export function useFactoryListController(): QueryState<readonly FactorySummary[]> {
  const queryService = useQueryService();

  return useAsyncQuery<readonly FactorySummary[]>(
    queryService,
    'factory-list',
    async () => {
      const factories = await queryService.listFactories();
      if (factories.length === 0) {
        return { status: 'empty' };
      }
      return { status: 'ready', data: factories };
    },
  );
}
