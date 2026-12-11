import { useAsyncQuery } from '../../controller/useAsyncQuery';
import { useQueryService } from '../../model/queryServiceContext';
import type { EmployeeRecord, FactorySummary, QueryState } from '../../model/types';

export interface EmployeeListPageData {
  readonly factory: FactorySummary;
  readonly employees: readonly EmployeeRecord[];
}

export function useEmployeeListController(
  factoryId: string,
): QueryState<EmployeeListPageData> {
  const queryService = useQueryService();

  return useAsyncQuery<EmployeeListPageData>(
    queryService,
    `employee-list:${factoryId}`,
    async () => {
      const [factory, employees] = await Promise.all([
        queryService.getFactoryById(factoryId),
        queryService.getEmployeesByFactory(factoryId),
      ]);

      if (!factory) {
        return {
          status: 'not-found',
          message: `Factory "${factoryId}" does not exist.`,
        };
      }

      return {
        status: 'ready',
        data: { factory, employees },
      };
    },
  );
}
