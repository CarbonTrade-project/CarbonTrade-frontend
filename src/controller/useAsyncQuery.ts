import { useEffect, useRef, useState } from 'react';
import type { FactoryQueryService } from '../model/queryInterface';
import type { QueryState } from '../model/types';

interface ResolvedQuery<T> {
  readonly service: FactoryQueryService;
  readonly key: string;
  readonly state: QueryState<T>;
}

/**
 * Runs an asynchronous read query and protects the view against stale/late responses.
 * When service or queryKey changes (e.g., switching factories or swapping data source),
 * the hook immediately renders a loading state and discards any late in-flight response
 * from a previous request.
 */
export function useAsyncQuery<T>(
  service: FactoryQueryService,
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
        setResolved({ service, key: queryKey, state: nextState });
      })
      .catch((error: unknown) => {
        if (cancelled || currentRequestId !== requestIdRef.current) {
          return;
        }
        const message =
          error instanceof Error && error.message.trim().length > 0
            ? error.message
            : 'Unable to read data from the query source.';
        setResolved({
          service,
          key: queryKey,
          state: { status: 'error', message },
        });
      });

    return () => {
      cancelled = true;
    };
  }, [service, queryKey]);

  if (
    resolved === null ||
    resolved.service !== service ||
    resolved.key !== queryKey
  ) {
    return { status: 'loading' };
  }

  return resolved.state;
}
