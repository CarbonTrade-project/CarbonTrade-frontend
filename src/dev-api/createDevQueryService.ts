import type { EmployeeMembershipStore } from '../model/membershipStore';
import type { FactoryQueryService } from '../model/queryInterface';
import {
  DEFAULT_SAMPLE_DATASET,
  type SampleDataset,
} from '../mocks/mockDatasets';
import { createApiClient, createFetchTransport } from '../api/apiClient';
import { createApiFactoryQueryService } from '../api/apiFactoryQueryService';
import { createMockApiTransport } from './mockApiTransport';
import { getApiBaseUrl, getApiMode, type ApiMode } from '../api/apiRoutes';

export interface DevQueryServiceOptions {
  readonly mode?: ApiMode;
  readonly baseUrl?: string;
  readonly mockDataset?: SampleDataset;
  readonly sourceLabel?: string;
  readonly membershipStore?: EmployeeMembershipStore;
}

export function createConfiguredFactoryQueryService(
  options: DevQueryServiceOptions = {},
): FactoryQueryService {
  const mode = options.mode ?? getApiMode();
  const baseUrl = options.baseUrl ?? getApiBaseUrl();
  if (mode === 'live') {
    return createApiFactoryQueryService(
      createApiClient(createFetchTransport({ baseUrl })),
      { sourceLabel: options.sourceLabel ?? '正式 API', isSampleData: false },
    );
  }

  return createApiFactoryQueryService(
    createApiClient(
      createMockApiTransport(options.mockDataset ?? DEFAULT_SAMPLE_DATASET, {
        membershipStore: options.membershipStore,
      }),
    ),
    {
      sourceLabel: options.sourceLabel ?? '範例資料（模擬 API）',
      isSampleData: true,
    },
  );
}
