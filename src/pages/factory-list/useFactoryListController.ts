import { useMemo } from 'react';
import { useApiClient } from '../../api/apiClientContext';
import { listFactories } from '../../api/endpoints/factory.api';
import { useAsyncQuery } from '../../controller/useAsyncQuery';
import { useAuth } from '../../model/authContextDef';
import {
  type FactorySummary,
  type QueryState,
} from '../../model/types';
import { canAccessFactoryInternalData } from '../../model/authTypes';

export function useFactoryListController(): QueryState<readonly FactorySummary[]> {
  const client = useApiClient();
  const { currentUser } = useAuth();

  const queryState = useAsyncQuery<readonly FactorySummary[]>(
    client,
    'factory-list',
    async () => {
      const factories = await listFactories(client);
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