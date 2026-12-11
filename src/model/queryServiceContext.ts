import { createContext, useContext } from 'react';
import type { FactoryQueryService } from './queryInterface';

export const QueryServiceContext = createContext<FactoryQueryService | null>(null);

export function useQueryService(): FactoryQueryService {
  const service = useContext(QueryServiceContext);
  if (!service) {
    throw new Error('QueryServiceProvider 尚未設定資料服務。');
  }
  return service;
}
