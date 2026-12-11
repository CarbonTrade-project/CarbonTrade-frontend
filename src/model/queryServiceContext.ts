import { createContext, useContext } from 'react';
import type { FactoryQueryService } from './queryInterface';
import { defaultSampleQueryService } from './sampleDataSource';

export const QueryServiceContext = createContext<FactoryQueryService>(
  defaultSampleQueryService,
);

export function useQueryService(): FactoryQueryService {
  return useContext(QueryServiceContext);
}
