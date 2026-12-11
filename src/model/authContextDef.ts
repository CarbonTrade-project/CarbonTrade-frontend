import { createContext, useContext } from 'react';
import type { AuthService } from './authInterface';
import type { AuthUser, LoginInput, RegisterInput } from './authTypes';
import { defaultSampleAuthService } from './sampleAuthService';

export interface AuthContextValue {
  readonly authService: AuthService;
  readonly currentUser: AuthUser | null;
  readonly isLoading: boolean;
  login(input: LoginInput): Promise<AuthUser>;
  register(input: RegisterInput): Promise<AuthUser>;
  logout(): Promise<void>;
}

const defaultAuthContextValue: AuthContextValue = {
  authService: defaultSampleAuthService,
  currentUser: null,
  isLoading: false,
  login: (input) => defaultSampleAuthService.login(input),
  register: (input) => defaultSampleAuthService.register(input),
  logout: () => defaultSampleAuthService.logout(),
};

export const AuthContext = createContext<AuthContextValue>(
  defaultAuthContextValue,
);

export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}
