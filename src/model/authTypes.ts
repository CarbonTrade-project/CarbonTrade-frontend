import type { CreateFactoryInput } from './types';

export type UserRole = 'owner' | 'employee';

export interface AuthUser {
  readonly id: string;
  readonly username: string;
  readonly displayName: string;
  readonly role: UserRole;
  /** Factory IDs owned by this user when role is 'owner'. */
  readonly ownedFactoryIds: readonly string[];
  /** Factory IDs this user is assigned to when role is 'employee'. */
  readonly assignedFactoryIds: readonly string[];
  /** Contact metadata provided when role is 'employee'. */
  readonly jobTitle?: string;
  readonly telephone?: string;
}

export function isDevAuthBypassEnabled(): boolean {
  if (!import.meta.env.DEV) return false;
  if (import.meta.env.VITE_USE_MOCK === 'true') return true;
  if (typeof window !== 'undefined') {
    return new URLSearchParams(window.location.search).get('mock') === '1';
  }
  return false;
}

export function isUserFactory(
  user: AuthUser | null,
  factoryId: string,
): boolean {
  if (!user) {
    return false;
  }
  if (user.role === 'owner') {
    return user.ownedFactoryIds.includes(factoryId);
  }
  return user.assignedFactoryIds.includes(factoryId);
}

export function canAccessFactoryInternalData(
  user: AuthUser | null,
  factoryId: string,
): boolean {
  if (isDevAuthBypassEnabled()) {
    return true;
  }
  return isUserFactory(user, factoryId);
}

/**
 * Assigned Employee OR Owner of the factory can create/edit sensor logs and
 * inspect/create/resolve anomalies for that factory.
 */
export function canOperateFactoryLogs(
  user: AuthUser | null,
  factoryId: string,
): boolean {
  return canAccessFactoryInternalData(user, factoryId);
}

/**
 * Only the Factory Owner of the factory can manage sensors (create/edit/delete)
 * and employee records (create/add/edit/remove).
 */
export function canManageFactoryAssets(
  user: AuthUser | null,
  factoryId: string,
): boolean {
  if (isDevAuthBypassEnabled()) {
    return true;
  }
  return Boolean(
    user && user.role === 'owner' && user.ownedFactoryIds.includes(factoryId),
  );
}

export interface LoginInput {
  readonly username: string;
  readonly password: string;
}

export interface RegisterInput {
  readonly username: string;
  readonly displayName: string;
  readonly password: string;
  readonly role: UserRole;
  /** Required when role is 'owner' and selecting an existing factory. */
  readonly ownedFactoryId?: string;
  /** Optional new factory created atomically during owner registration. */
  readonly newFactory?: CreateFactoryInput;
  /** Required when role is 'employee'. */
  readonly jobTitle?: string;
  readonly telephone?: string;
}

export interface UpdateProfileInput {
  readonly displayName?: string;
  readonly jobTitle?: string;
  readonly telephone?: string;
  readonly currentPassword?: string;
  readonly newPassword?: string;
}
