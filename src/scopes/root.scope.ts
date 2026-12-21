import {
  createApiClient,
  createFetchTransport,
  withMock,
  type ApiClient,
  type MockRouteTable,
} from '../api/apiClient';
import { createHttpAuthService } from '../api/httpAuthService';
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

export function createRootScope(options: RootScopeOptions): RootScope {
  const baseTransport = createFetchTransport({ baseUrl: options.apiBaseUrl });
  const transport = options.mocks
    ? withMock(options.mocks)(baseTransport)
    : baseTransport;

  return {
    apiClient: options.apiClient ?? createApiClient(transport),
    authService:
      options.authService ?? createHttpAuthService(options.apiBaseUrl),
  };
}
