import { useMemo } from 'react';
import { useApiClient } from '../../api/apiClientContext';
import {
  listFactories,
  searchFactoriesByName,
} from '../../api/endpoints/factory.api';
import { useAsyncQuery } from '../../controller/useAsyncQuery';
import { useDebouncedValue } from '../../controller/useDebouncedValue';
import { useAuth } from '../../model/authContextDef';
import { isUserFactory } from '../../model/authTypes';
import {
  type FactorySummary,
  type QueryState,
} from '../../model/types';

export function useFactoryListController(
  searchQuery = '',
): QueryState<readonly FactorySummary[]> {
  const client = useApiClient();
  const { currentUser } = useAuth();
  const debouncedQuery = useDebouncedValue(searchQuery.trim(), 300);

  const queryState = useAsyncQuery<readonly FactorySummary[]>(
    client,
    `factory-list:${debouncedQuery}`,
    async () => {
      const factories = debouncedQuery
        ? await searchFactoriesByName(client, debouncedQuery)
        : await listFactories(client);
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
      const aIsOwn = isUserFactory(currentUser, a.id) ? 1 : 0;
      const bIsOwn = isUserFactory(currentUser, b.id) ? 1 : 0;
      return bIsOwn - aIsOwn;
    });

    return { status: 'ready', data: sorted };
  }, [queryState, currentUser]);
}
