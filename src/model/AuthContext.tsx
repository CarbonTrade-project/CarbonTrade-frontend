import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AuthContext, type AuthContextValue } from './authContextDef';
import type { AuthService } from './authInterface';
import type { AuthUser, LoginInput, RegisterInput } from './authTypes';

export interface AuthProviderProps {
  readonly service: AuthService;
  readonly children: ReactNode;
}

export function AuthProvider({ service, children }: AuthProviderProps) {
  const [session, setSession] = useState<{
    readonly service: AuthService;
    readonly user: AuthUser | null;
    readonly ready: boolean;
  }>({
    service,
    user: null,
    ready: false,
  });

  useEffect(() => {
    let cancelled = false;

    service
      .getCurrentUser()
      .then((user) => {
        if (!cancelled) {
          setSession({ service, user, ready: true });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSession({ service, user: null, ready: true });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [service]);

  const login = useCallback(
    async (input: LoginInput): Promise<AuthUser> => {
      const user = await service.login(input);
      setSession({ service, user, ready: true });
      return user;
    },
    [service],
  );

  const register = useCallback(
    async (input: RegisterInput): Promise<AuthUser> => {
      const user = await service.register(input);
      setSession({ service, user, ready: true });
      return user;
    },
    [service],
  );

  const logout = useCallback(async (): Promise<void> => {
    await service.logout();
    setSession({ service, user: null, ready: true });
  }, [service]);

  const isLoading = session.service !== service || !session.ready;
  const currentUser = session.service === service ? session.user : null;

  const value = useMemo<AuthContextValue>(
    () => ({
      authService: service,
      currentUser,
      isLoading,
      login,
      register,
      logout,
    }),
    [service, currentUser, isLoading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
