import { useEffect, useRef, useState } from 'react';
import type { ApiClient } from '../api/apiClient';
import { getApiErrorMessage } from '../api/apiError';
import type { QueryState } from '../model/types';

interface ResolvedQuery<T> {
  readonly client: ApiClient;
  readonly key: string;
  readonly state: QueryState<T>;
}

/**
 * Runs an asynchronous read query and protects the view against stale/late responses.
 * When client or queryKey changes (e.g., switching factories), the hook immediately
 * renders a loading state and discards any late in-flight response from a previous request.
 */
export function useAsyncQuery<T>(
  client: ApiClient,
  queryKey: string,
  loader: () => Promise<QueryState<T>>,
): QueryState<T> {
  const [resolved, setResolved] = useState<ResolvedQuery<T> | null>(null);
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
    resolved === null ||
    resolved.client !== client ||
    resolved.key !== queryKey
  ) {
    return { status: 'loading' };
  }

  return resolved.state;
}
