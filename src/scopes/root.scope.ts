import { createApiFactoryQueryService } from '../api/apiFactoryQueryService';
import { createApiClient, createFetchTransport } from '../api/apiClient';
import { createHttpAuthService } from '../api/httpAuthService';
import type { AuthService } from '../model/authInterface';
import type { FactoryQueryService } from '../model/queryInterface';
import { createFailingQueryService } from '../dev-api/failingQueryService';
import { createConfiguredFactoryQueryService } from '../dev-api/createDevQueryService';
import { createSampleAuthService } from '../dev-api/sampleAuthService';
import {
  PAGINATION_SAMPLE_DATASET,
  SECONDARY_SAMPLE_DATASET,
} from '../mocks/mockDatasets';

export interface RootScopeOptions {
  readonly isDevelopment: boolean;
  readonly dataset?: string | null;
  readonly apiBaseUrl: string;
  readonly queryService?: FactoryQueryService;
  readonly authService?: AuthService;
}

export interface RootScope {
  readonly queryService: FactoryQueryService;
  readonly authService: AuthService;
  readonly showSampleAccounts: boolean;
}

function createLiveQueryService(apiBaseUrl: string): FactoryQueryService {
  const client = createApiClient(createFetchTransport({ baseUrl: apiBaseUrl }));
  return createApiFactoryQueryService(client, {
    sourceLabel: '正式 API',
    isSampleData: false,
  });
}

function createQueryService(
  options: RootScopeOptions,
): FactoryQueryService {
  if (!options.isDevelopment) return createLiveQueryService(options.apiBaseUrl);

  switch (options.dataset) {
    case 'secondary':
      return createConfiguredFactoryQueryService({
        mode: 'mock',
        mockDataset: SECONDARY_SAMPLE_DATASET,
        sourceLabel: '範例資料 — 資料集 B（模擬 API）',
      });
    case 'large':
      return createConfiguredFactoryQueryService({
        mode: 'mock',
        mockDataset: PAGINATION_SAMPLE_DATASET,
        sourceLabel: '大量分頁測試資料（模擬 API）',
      });
    case 'error':
      return createFailingQueryService();
    case 'mock':
      return createConfiguredFactoryQueryService({ mode: 'mock' });
    default:
      return createLiveQueryService(options.apiBaseUrl);
  }
}

function usesSampleAuth(options: RootScopeOptions): boolean {
  return options.isDevelopment
    && ['mock', 'secondary', 'large', 'error'].includes(options.dataset ?? '');
}

export function createRootScope(options: RootScopeOptions): RootScope {
  const showSampleAccounts = !options.authService && usesSampleAuth(options);
  return {
    queryService:
      options.queryService ?? createQueryService(options),
    authService:
      options.authService
      ?? (showSampleAccounts
        ? createSampleAuthService()
        : createHttpAuthService(options.apiBaseUrl)),
    showSampleAccounts,
  };
}
