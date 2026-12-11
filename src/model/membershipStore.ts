import type { EmployeeRecord } from './types';

export interface EmployeeMembershipStore {
  getEmployeesByFactory(factoryId: string): readonly EmployeeRecord[];
  getFactoryIdsByEmployee(employeeId: string): readonly string[];
  hasEmployee(factoryId: string, employeeId: string): boolean;
  isEmployeeRemoved(factoryId: string, employeeId: string): boolean;
  addEmployee(record: EmployeeRecord): void;
  updateEmployee(record: EmployeeRecord): void;
  removeEmployee(factoryId: string, employeeId: string): void;
  clear(): void;
}

export function createEmployeeMembershipStore(): EmployeeMembershipStore {
  const byFactory = new Map<string, EmployeeRecord[]>();
  const removedKeys = new Set<string>();

  function pairKey(factoryId: string, employeeId: string): string {
    return `${factoryId}::${employeeId}`;
  }

  return {
    getEmployeesByFactory(factoryId: string): readonly EmployeeRecord[] {
      return [...(byFactory.get(factoryId) ?? [])];
    },

    getFactoryIdsByEmployee(employeeId: string): readonly string[] {
      const factoryIds: string[] = [];
      for (const [factoryId, list] of byFactory.entries()) {
        if (list.some((item) => item.id === employeeId)) {
          factoryIds.push(factoryId);
        }
      }
      return factoryIds;
    },

    hasEmployee(factoryId: string, employeeId: string): boolean {
      const list = byFactory.get(factoryId) ?? [];
      return list.some((item) => item.id === employeeId);
    },

    isEmployeeRemoved(factoryId: string, employeeId: string): boolean {
      return removedKeys.has(pairKey(factoryId, employeeId));
    },

    addEmployee(record: EmployeeRecord): void {
      removedKeys.delete(pairKey(record.factoryId, record.id));
      const list = byFactory.get(record.factoryId) ?? [];
      if (!list.some((item) => item.id === record.id)) {
        list.push(record);
        byFactory.set(record.factoryId, list);
      }
    },

    updateEmployee(record: EmployeeRecord): void {
      const list = byFactory.get(record.factoryId);
      if (!list) {
        return;
      }
      const index = list.findIndex((item) => item.id === record.id);
      if (index !== -1) {
        list[index] = record;
      }
    },

    removeEmployee(factoryId: string, employeeId: string): void {
      removedKeys.add(pairKey(factoryId, employeeId));
      const list = byFactory.get(factoryId);
      if (!list) {
        return;
      }
      const filtered = list.filter((item) => item.id !== employeeId);
      if (filtered.length === 0) {
        byFactory.delete(factoryId);
      } else {
        byFactory.set(factoryId, filtered);
      }
    },

    clear(): void {
      byFactory.clear();
      removedKeys.clear();
    },
  };
}

export const defaultEmployeeMembershipStore: EmployeeMembershipStore =
  createEmployeeMembershipStore();
