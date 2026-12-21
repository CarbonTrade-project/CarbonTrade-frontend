import type {
  AuthUser,
  LoginInput,
  RegisterInput,
  UpdateProfileInput,
} from './authTypes';
import type { EmployeeRecord } from './types';

/**
 * Asynchronous authentication and factory-membership interface.
 * Backed by a sample implementation for front-end acceptance checks;
 * can be replaced by an HTTP API implementation without changing pages.
 */
export interface AuthService {
  getCurrentUser(): Promise<AuthUser | null>;
  login(input: LoginInput): Promise<AuthUser>;
  register(input: RegisterInput): Promise<AuthUser>;
  updateProfile(input: UpdateProfileInput): Promise<AuthUser>;
  logout(): Promise<void>;
  searchAvailableEmployeeForFactory(
    factoryId: string,
    query: string,
  ): Promise<AuthUser | null>;
  addEmployeeToFactory(
    factoryId: string,
    employeeUserId: string,
  ): Promise<EmployeeRecord>;
}
