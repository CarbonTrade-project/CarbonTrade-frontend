import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { clearAccessToken } from '../api/authTokenStorage';
import { AuthContext, type AuthContextValue } from './authContextDef';
import type { AuthService } from './authInterface';
import type {
  AuthUser,
  LoginInput,
  RegisterInput,
  UpdateProfileInput,
} from './authTypes';

export interface AuthProviderProps {
  readonly service: AuthService;
  readonly children: ReactNode;
}

export function AuthProvider({ service, children }: AuthProviderProps) {
  const logoutInProgress = useRef(false);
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

  useEffect(() => {
    const handleUnauthorized = () => {
      if (logoutInProgress.current) return;
      if (!session.user) {
        return;
      }
      logoutInProgress.current = true;
      void service.logout().catch(() => undefined).finally(() => {
        setSession({ service, user: null, ready: true });
        logoutInProgress.current = false;
        window.dispatchEvent(new Event('carbontrade:session-expired'));
        try {
          window.localStorage.setItem(
            'carbontrade.auth.logout',
            `${Date.now()}-${Math.random()}`,
          );
        } catch {
          // The current tab still clears its session if storage is unavailable.
        }
      });
    };
    window.addEventListener('carbontrade:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('carbontrade:unauthorized', handleUnauthorized);
  }, [service, session]);

  useEffect(() => {
    const handleLogoutInAnotherTab = (event: StorageEvent) => {
      if (event.key !== 'carbontrade.auth.logout' || !event.newValue) return;
      clearAccessToken();
      setSession({ service, user: null, ready: true });
      window.dispatchEvent(new Event('carbontrade:remote-logout'));
    };
    window.addEventListener('storage', handleLogoutInAnotherTab);
    return () => window.removeEventListener('storage', handleLogoutInAnotherTab);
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

  const updateProfile = useCallback(
    async (input: UpdateProfileInput): Promise<AuthUser> => {
      const user = await service.updateProfile(input);
      setSession({ service, user, ready: true });
      return user;
    },
    [service],
  );

  const logout = useCallback(async (): Promise<void> => {
    if (logoutInProgress.current) return;
    logoutInProgress.current = true;
    try {
      await service.logout();
    } finally {
      setSession({ service, user: null, ready: true });
      try {
        window.localStorage.setItem(
          'carbontrade.auth.logout',
          `${Date.now()}-${Math.random()}`,
        );
      } catch {
        // Keep the current tab logged out when browser storage is unavailable.
      }
      logoutInProgress.current = false;
    }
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
      updateProfile,
      logout,
    }),
    [service, currentUser, isLoading, login, register, updateProfile, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
