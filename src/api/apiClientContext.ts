import { createContext, useContext } from 'react';
import type { ApiClient } from './apiClient';

export const ApiClientContext = createContext<ApiClient | null>(null);

export function useApiClient(): ApiClient {
  const client = useContext(ApiClientContext);
  if (!client) {
    throw new Error('ApiClientProvider 尚未設定 ApiClient。');
  }
  return client;
}
