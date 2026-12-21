import {
  createApiClient,
  createFetchTransport,
  withMock,
  type ApiClient,
  type MockRouteTable,
} from '../api/apiClient';
import { createHttpAuthService } from '../api/httpAuthService';
import { createDevMockRoutes } from '../api/mockData';
import type { AuthService } from '../model/authInterface';

export interface RootScopeOptions {
  readonly apiBaseUrl: string;
  readonly mocks?: MockRouteTable;
  readonly apiClient?: ApiClient;
  readonly authService?: AuthService;
}

export interface RootScope {
  readonly apiClient: ApiClient;
  readonly authService: AuthService;
}

function shouldEnableDevMocks(): boolean {
  if (!import.meta.env.DEV) return false;
  if (import.meta.env.VITE_USE_MOCK === 'true') return true;
  if (typeof window !== 'undefined') {
    return new URLSearchParams(window.location.search).get('mock') === '1';
  }
  return false;
}

export function createRootScope(options: RootScopeOptions): RootScope {
  const baseTransport = createFetchTransport({ baseUrl: options.apiBaseUrl });
  const activeMocks =
    options.mocks ?? (shouldEnableDevMocks() ? createDevMockRoutes() : undefined);
  const transport = activeMocks
    ? withMock(activeMocks)(baseTransport)
    : baseTransport;

  return {
    apiClient: options.apiClient ?? createApiClient(transport),
    authService:
      options.authService ?? createHttpAuthService(options.apiBaseUrl),
  };
}
