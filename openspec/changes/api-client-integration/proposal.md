## Why

The front end currently reads directly from an in-memory sample data module (`sampleDataSource.ts`). Because the back-end API is not yet ready, we need to transition the data layer to a structured HTTP API client architecture now—returning mock API responses that conform to a documented API contract—so that switching to the real back end later requires minimal configuration changes without touching any page components.

## What Changes

- **Dedicated API Route Registry** (`src/api/apiRoutes.ts`): Centralize the API base URL and all endpoint path builders in a single file so route changes only require editing one place.
- **Centralized API Error Handling** (`src/api/apiError.ts`): Extract HTTP status mapping, network/timeout handling, backend error envelope parsing, and user-facing error normalization into a standalone error module.
- **Typed API Client & DTO Mappers** (`src/api/apiClient.ts`, `src/api/apiDtos.ts`, `src/api/apiFactoryQueryService.ts`): Implement `FactoryQueryService` over the HTTP API client and DTO-to-domain mappers.
- **Mock API Transport with One-Switch Cutover** (`src/api/mockApiTransport.ts`): Serve sample responses through the exact same API routes, DTO schemas, and error envelopes as the live HTTP transport, controlled by a single configuration switch (`VITE_API_MODE=mock | live` and `VITE_API_BASE_URL`).
- **Back-End API Contract Documentation** (`docs/api-contract.md`): Deliver a complete API specification for the back-end team detailing every endpoint, HTTP method, path, response schema, error envelope, and JSON examples.

Real back-end server implementation, database migrations, and write/mutation APIs for carbon sales remain outside the scope of this change.

## Capabilities

### New Capabilities

- `api-integration`: Covers the centralized API route registry, extracted API error handling module, DTO-mapped API query service with mock/live transport switching, and back-end API contract documentation.

### Modified Capabilities

None.

## Impact

- Adds a new `src/api/` layer (`apiRoutes.ts`, `apiError.ts`, `apiDtos.ts`, `apiClient.ts`, `mockApiTransport.ts`, `apiFactoryQueryService.ts`) and `.env.example` documenting `VITE_API_MODE` and `VITE_API_BASE_URL`.
- Updates [App.tsx](file:///C:/Users/IAN10/source/code/carbon/carbon-frontend/src/App.tsx) composition root to instantiate the API-backed `FactoryQueryService` (defaulting to mock transport until `VITE_API_MODE=live` is enabled).
- Adds [docs/api-contract.md](file:///C:/Users/IAN10/source/code/carbon/carbon-frontend/docs/api-contract.md) for the back-end team.
- Existing page components under `src/pages/` continue consuming `FactoryQueryService` without modification.
