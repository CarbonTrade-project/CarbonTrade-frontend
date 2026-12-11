import type { ReactNode } from 'react';
import type { FactoryQueryService } from './queryInterface';
import { QueryServiceContext } from './queryServiceContext';

export interface QueryServiceProviderProps {
  readonly service: FactoryQueryService;
  readonly children: ReactNode;
}

export function QueryServiceProvider({
  service,
  children,
}: QueryServiceProviderProps) {
  return (
    <QueryServiceContext.Provider value={service}>
      {children}
    </QueryServiceContext.Provider>
  );
}
