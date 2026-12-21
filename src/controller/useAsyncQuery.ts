import { useEffect, useRef, useState } from 'react';
import type { ApiClient } from '../api/apiClient';
import { getApiErrorMessage } from '../api/apiError';
import type { QueryState } from '../model/types';

interface ResolvedQuery<T> {
  readonly client: ApiClient;
  readonly key: string;
  readonly state: QueryState<T>;
}

const queryCache = new WeakMap<ApiClient, Map<string, QueryState<unknown>>>();

function readCachedState<T>(
  client: ApiClient,
  key: string,
): QueryState<T> | undefined {
  const cached = queryCache.get(client)?.get(key);
  return cached as QueryState<T> | undefined;
}

function writeCachedState<T>(
  client: ApiClient,
  key: string,
  state: QueryState<T>,
): void {
  if (state.status !== 'ready' && state.status !== 'empty') {
    return;
  }
  let clientMap = queryCache.get(client);
  if (!clientMap) {
    clientMap = new Map();
    queryCache.set(client, clientMap);
  }
  clientMap.set(key, state);
}

/**
 * Runs an asynchronous read query with stale-while-revalidate in-memory caching
 * and stale/late response protection. Previously loaded keys render immediately
 * on tab switches while silently refreshing in the background.
 */
export function useAsyncQuery<T>(
  client: ApiClient,
  queryKey: string,
  loader: () => Promise<QueryState<T>>,
): QueryState<T> {
  const [resolved, setResolved] = useState<ResolvedQuery<T> | null>(() => {
    const cached = readCachedState<T>(client, queryKey);
    return cached ? { client, key: queryKey, state: cached } : null;
  });
  const requestIdRef = useRef(0);
  const loaderRef = useRef(loader);

  useEffect(() => {
    loaderRef.current = loader;
  });

  useEffect(() => {
    const currentRequestId = requestIdRef.current + 1;
    requestIdRef.current = currentRequestId;
    let cancelled = false;

    loaderRef
      .current()
      .then((nextState) => {
        if (cancelled || currentRequestId !== requestIdRef.current) {
          return;
        }
        writeCachedState(client, queryKey, nextState);
        setResolved({ client, key: queryKey, state: nextState });
      })
      .catch((error: unknown) => {
        if (cancelled || currentRequestId !== requestIdRef.current) {
          return;
        }
        const message = getApiErrorMessage(error);
        setResolved({
          client,
          key: queryKey,
          state: { status: 'error', message },
        });
      });

    return () => {
      cancelled = true;
    };
  }, [client, queryKey]);

  if (
    resolved !== null
    && resolved.client === client
    && resolved.key === queryKey
  ) {
    return resolved.state;
  }

  const cached = readCachedState<T>(client, queryKey);
  if (cached) {
    return cached;
  }

  return { status: 'loading' };
}
