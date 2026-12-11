import { useCallback, useState } from 'react';
import { useAsyncQuery } from '../../controller/useAsyncQuery';
import { useAuth } from '../../model/authContextDef';
import type { AuthUser } from '../../model/authTypes';
import { useQueryService } from '../../model/queryServiceContext';
import type { EmployeeRecord, FactorySummary, QueryState } from '../../model/types';

export interface EmployeeListPageData {
  readonly factory: FactorySummary;
  readonly employees: readonly EmployeeRecord[];
  readonly availableEmployees: readonly AuthUser[];
}

export interface EmployeeListControllerResult {
  readonly queryState: QueryState<EmployeeListPageData>;
  readonly canManageEmployees: boolean;
  addEmployee: (employeeUserId: string) => Promise<void>;
}

export function useEmployeeListController(
  factoryId: string,
): EmployeeListControllerResult {
  const queryService = useQueryService();
  const { authService, currentUser } = useAuth();
  const [refreshTick, setRefreshTick] = useState(0);

  const canManageEmployees = Boolean(
    currentUser &&
      currentUser.role === 'owner' &&
      currentUser.ownedFactoryIds.includes(factoryId),
  );

  const queryState = useAsyncQuery<EmployeeListPageData>(
    queryService,
    `employee-list:${factoryId}:${refreshTick}:${currentUser?.id ?? 'guest'}`,
    async () => {
      const [factory, employees, availableEmployees] = await Promise.all([
        queryService.getFactoryById(factoryId),
        queryService.getEmployeesByFactory(factoryId),
        canManageEmployees
          ? authService.listAvailableEmployeesForFactory(factoryId)
          : Promise.resolve<readonly AuthUser[]>([]),
      ]);

      if (!factory) {
        return {
          status: 'not-found',
          message: `Factory "${factoryId}" does not exist.`,
        };
      }

      return {
        status: 'ready',
        data: { factory, employees, availableEmployees },
      };
    },
  );

  const addEmployee = useCallback(
    async (employeeUserId: string): Promise<void> => {
      await authService.addEmployeeToFactory(factoryId, employeeUserId);
      setRefreshTick((tick) => tick + 1);
    },
    [authService, factoryId],
  );

  return {
    queryState,
    canManageEmployees,
    addEmployee,
  };
}
