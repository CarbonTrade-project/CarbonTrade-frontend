import { createApiFactoryQueryService } from '../api/apiFactoryQueryService';
import { createApiClient, createFetchTransport } from '../api/apiClient';
import { createHttpAuthService } from '../api/httpAuthService';
import type { AuthService } from '../model/authInterface';
import type { FactoryQueryService } from '../model/queryInterface';

export interface RootScopeOptions {
  readonly apiBaseUrl: string;
  readonly queryService?: FactoryQueryService;
  readonly authService?: AuthService;
}

export interface RootScope {
  readonly queryService: FactoryQueryService;
  readonly authService: AuthService;
}

function createLiveQueryService(apiBaseUrl: string): FactoryQueryService {
  const client = createApiClient(createFetchTransport({ baseUrl: apiBaseUrl }));
  return createApiFactoryQueryService(client, {
    sourceLabel: '正式 API',
  });
}

export function createRootScope(options: RootScopeOptions): RootScope {
  return {
    queryService:
      options.queryService ?? createLiveQueryService(options.apiBaseUrl),
    authService:
      options.authService ?? createHttpAuthService(options.apiBaseUrl),
  };
}
