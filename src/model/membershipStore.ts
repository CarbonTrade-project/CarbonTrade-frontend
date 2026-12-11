import type { EmployeeRecord } from './types';

export interface EmployeeMembershipStore {
  getEmployeesByFactory(factoryId: string): readonly EmployeeRecord[];
  hasEmployee(factoryId: string, employeeId: string): boolean;
  addEmployee(record: EmployeeRecord): void;
  clear(): void;
}

export function createEmployeeMembershipStore(): EmployeeMembershipStore {
  const byFactory = new Map<string, EmployeeRecord[]>();

  return {
    getEmployeesByFactory(factoryId: string): readonly EmployeeRecord[] {
      return [...(byFactory.get(factoryId) ?? [])];
    },

    hasEmployee(factoryId: string, employeeId: string): boolean {
      const list = byFactory.get(factoryId) ?? [];
      return list.some((item) => item.id === employeeId);
    },

    addEmployee(record: EmployeeRecord): void {
      const list = byFactory.get(record.factoryId) ?? [];
      if (!list.some((item) => item.id === record.id)) {
        list.push(record);
        byFactory.set(record.factoryId, list);
      }
    },

    clear(): void {
      byFactory.clear();
    },
  };
}

export const defaultEmployeeMembershipStore: EmployeeMembershipStore =
  createEmployeeMembershipStore();
