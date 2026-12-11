export type UserRole = 'owner' | 'employee';

export interface AuthUser {
  readonly id: string;
  readonly username: string;
  readonly displayName: string;
  readonly role: UserRole;
  /** Factory IDs owned by this user when role is 'owner'. */
  readonly ownedFactoryIds: readonly string[];
  /** Contact metadata provided when role is 'employee'. */
  readonly jobTitle?: string;
  readonly telephone?: string;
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
