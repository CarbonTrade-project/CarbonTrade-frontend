import { useMemo } from 'react';
import { useAsyncQuery } from '../../controller/useAsyncQuery';
import { useAuth } from '../../model/authContextDef';
import { useQueryService } from '../../model/queryServiceContext';
import {
  type FactorySummary,
  type QueryState,
} from '../../model/types';
import { canAccessFactoryInternalData } from '../../model/authTypes';

export function useFactoryListController(): QueryState<readonly FactorySummary[]> {
  const queryService = useQueryService();
  const { currentUser } = useAuth();

  const queryState = useAsyncQuery<readonly FactorySummary[]>(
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

  return useMemo(() => {
    if (queryState.status !== 'ready' || !currentUser) {
      return queryState;
    }

    const sorted = [...queryState.data].sort((a, b) => {
      const aIsOwn = canAccessFactoryInternalData(currentUser, a.id) ? 1 : 0;
      const bIsOwn = canAccessFactoryInternalData(currentUser, b.id) ? 1 : 0;
      return bIsOwn - aIsOwn;
    });

    return { status: 'ready', data: sorted };
  }, [queryState, currentUser]);
}