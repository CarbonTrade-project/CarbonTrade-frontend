import type { ReactNode } from 'react';
import type { ApiClient } from './apiClient';
import { ApiClientContext } from './apiClientContext';

export interface ApiClientProviderProps {
  readonly client: ApiClient;
  readonly children: ReactNode;
}

export function ApiClientProvider({ client, children }: ApiClientProviderProps) {
  return (
    <ApiClientContext.Provider value={client}>
      {children}
    </ApiClientContext.Provider>
  );
}
