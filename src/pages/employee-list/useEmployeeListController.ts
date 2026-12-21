import { useCallback, useState } from 'react';
import { useApiClient } from '../../api/apiClientContext';
import {
  deleteEmployee as deleteEmployeeApi,
  getEmployeesByFactory,
  updateEmployee as updateEmployeeApi,
} from '../../api/endpoints/employee.api';
import { getFactoryById } from '../../api/endpoints/factory.api';
import { useAsyncQuery } from '../../controller/useAsyncQuery';
import { useDebouncedValue } from '../../controller/useDebouncedValue';
import { useAuth } from '../../model/authContextDef';
import { canManageFactoryAssets, type AuthUser } from '../../model/authTypes';
import type {
  EmployeeRecord,
  FactorySummary,
  QueryState,
  UpdateEmployeeInput,
} from '../../model/types';

export interface EmployeeListPageData {
  readonly factory: FactorySummary;
  readonly employees: readonly EmployeeRecord[];
}

export interface EmployeeListControllerResult {
  readonly queryState: QueryState<EmployeeListPageData>;
  readonly canManageEmployees: boolean;
  searchAvailableEmployee: (query: string) => Promise<AuthUser | null>;
  addEmployee: (employeeUserId: string) => Promise<void>;
  updateEmployee: (
    employeeId: string,
    input: UpdateEmployeeInput,
  ) => Promise<void>;
  deleteEmployee: (employeeId: string) => Promise<void>;
}

export function useEmployeeListController(
  factoryId: string,
  searchQuery = '',
): EmployeeListControllerResult {
  const client = useApiClient();
  const { authService, currentUser } = useAuth();
  const [refreshTick, setRefreshTick] = useState(0);
  const debouncedQuery = useDebouncedValue(searchQuery.trim(), 300);

  const canManageEmployees = canManageFactoryAssets(currentUser, factoryId);

  const queryState = useAsyncQuery<EmployeeListPageData>(
    client,
    `employee-list:${factoryId}:${debouncedQuery}:${refreshTick}:${currentUser?.id ?? 'guest'}`,
    async () => {
      const [factory, employees] = await Promise.all([
        getFactoryById(client, factoryId),
        getEmployeesByFactory(client, factoryId, debouncedQuery || undefined),
      ]);

      if (!factory) {
        return {
          status: 'not-found',
          message: `找不到工廠「${factoryId}」。`,
        };
      }

      return {
        status: 'ready',
        data: { factory, employees },
      };
    },
  );

  const assertCanManage = useCallback(() => {
    if (!canManageEmployees) {
      throw new Error(
        '只有此工廠的負責人可以管理員工資料。',
      );
    }
  }, [canManageEmployees]);

  const addEmployee = useCallback(
    async (employeeUserId: string): Promise<void> => {
      assertCanManage();
      await authService.addEmployeeToFactory(factoryId, employeeUserId);
      setRefreshTick((tick) => tick + 1);
    },
    [assertCanManage, authService, factoryId],
  );

  const searchAvailableEmployee = useCallback(
    async (query: string) => {
      assertCanManage();
      return authService.searchAvailableEmployeeForFactory(factoryId, query);
    },
    [assertCanManage, authService, factoryId],
  );

  const updateEmployee = useCallback(
    async (employeeId: string, input: UpdateEmployeeInput): Promise<void> => {
      assertCanManage();
      await updateEmployeeApi(client, factoryId, employeeId, input);
      setRefreshTick((tick) => tick + 1);
    },
    [assertCanManage, client, factoryId],
  );

  const deleteEmployee = useCallback(
    async (employeeId: string): Promise<void> => {
      assertCanManage();
      await deleteEmployeeApi(client, factoryId, employeeId);
      setRefreshTick((tick) => tick + 1);
    },
    [assertCanManage, client, factoryId],
  );

  return {
    queryState,
    canManageEmployees,
    searchAvailableEmployee,
    addEmployee,
    updateEmployee,
    deleteEmployee,
  };
}
