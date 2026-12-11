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

export function canAccessFactoryInternalData(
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

export interface LoginInput {
  readonly username: string;
  readonly password: string;
}

export interface RegisterInput {
  readonly username: string;
  readonly displayName: string;
  readonly password: string;
  readonly role: UserRole;
  /** Required when role is 'owner'. */
  readonly ownedFactoryId?: string;
  /** Required when role is 'employee'. */
  readonly jobTitle?: string;
  readonly telephone?: string;
}
