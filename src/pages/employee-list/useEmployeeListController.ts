import { useCallback, useState } from 'react';
import { useAsyncQuery } from '../../controller/useAsyncQuery';
import { useAuth } from '../../model/authContextDef';
import { canManageFactoryAssets, type AuthUser } from '../../model/authTypes';
import { useQueryService } from '../../model/queryServiceContext';
import type {
  CreateEmployeeInput,
  EmployeeRecord,
  FactorySummary,
  QueryState,
  UpdateEmployeeInput,
} from '../../model/types';

export interface EmployeeListPageData {
  readonly factory: FactorySummary;
  readonly employees: readonly EmployeeRecord[];
  readonly availableEmployees: readonly AuthUser[];
}

export interface EmployeeListControllerResult {
  readonly queryState: QueryState<EmployeeListPageData>;
  readonly canManageEmployees: boolean;
  addEmployee: (
    employeeUserId: string,
    isCompanyEmployee?: boolean,
  ) => Promise<void>;
  createEmployee: (input: CreateEmployeeInput) => Promise<void>;
  updateEmployee: (
    employeeId: string,
    input: UpdateEmployeeInput,
  ) => Promise<void>;
  deleteEmployee: (employeeId: string) => Promise<void>;
}

export function useEmployeeListController(
  factoryId: string,
): EmployeeListControllerResult {
  const queryService = useQueryService();
  const { authService, currentUser } = useAuth();
  const [refreshTick, setRefreshTick] = useState(0);

  const canManageEmployees = canManageFactoryAssets(currentUser, factoryId);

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

  const assertCanManage = useCallback(() => {
    if (!canManageEmployees) {
      throw new Error(
        'Only the Factory Owner of this factory can manage employee records.',
      );
    }
  }, [canManageEmployees]);

  const addEmployee = useCallback(
    async (employeeUserId: string, isCompanyEmployee = true): Promise<void> => {
      assertCanManage();
      await authService.addEmployeeToFactory(
        factoryId,
        employeeUserId,
        isCompanyEmployee,
      );
      setRefreshTick((tick) => tick + 1);
    },
    [assertCanManage, authService, factoryId],
  );

  const createEmployee = useCallback(
    async (input: CreateEmployeeInput): Promise<void> => {
      assertCanManage();
      await queryService.createEmployee(factoryId, input);
      setRefreshTick((tick) => tick + 1);
    },
    [assertCanManage, queryService, factoryId],
  );

  const updateEmployee = useCallback(
    async (employeeId: string, input: UpdateEmployeeInput): Promise<void> => {
      assertCanManage();
      await queryService.updateEmployee(factoryId, employeeId, input);
      setRefreshTick((tick) => tick + 1);
    },
    [assertCanManage, queryService, factoryId],
  );

  const deleteEmployee = useCallback(
    async (employeeId: string): Promise<void> => {
      assertCanManage();
      await queryService.deleteEmployee(factoryId, employeeId);
      setRefreshTick((tick) => tick + 1);
    },
    [assertCanManage, queryService, factoryId],
  );

  return {
    queryState,
    canManageEmployees,
    addEmployee,
    createEmployee,
    updateEmployee,
    deleteEmployee,
  };
}
