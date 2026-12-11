import { createContext, useContext } from 'react';
import type { AuthService } from './authInterface';
import type { AuthUser, LoginInput, RegisterInput } from './authTypes';

export interface AuthContextValue {
  readonly authService: AuthService;
  readonly currentUser: AuthUser | null;
  readonly isLoading: boolean;
  login(input: LoginInput): Promise<AuthUser>;
  register(input: RegisterInput): Promise<AuthUser>;
  logout(): Promise<void>;
}

const unavailableAuthService: AuthService = {
  getCurrentUser: async () => null,
  login: async () => { throw new Error('尚未設定登入服務。'); },
  register: async () => { throw new Error('尚未設定註冊服務。'); },
  logout: async () => undefined,
  searchAvailableEmployeeForFactory: async () => null,
  addEmployeeToFactory: async () => { throw new Error('尚未設定員工服務。'); },
};

const defaultAuthContextValue: AuthContextValue = {
  authService: unavailableAuthService,
  currentUser: null,
  isLoading: false,
  login: (input) => unavailableAuthService.login(input),
  register: (input) => unavailableAuthService.register(input),
  logout: () => unavailableAuthService.logout(),
};

export const AuthContext = createContext<AuthContextValue>(
  defaultAuthContextValue,
);

export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}
