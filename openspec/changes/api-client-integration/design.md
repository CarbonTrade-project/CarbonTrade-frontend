## Context

```mermaid
flowchart LR
  Pages["7 Pages (unchanged)"] -->|"FactoryQueryService"| Adapter["apiFactoryQueryService.ts (DTO -> Domain)"]
  Adapter -->|"API_ROUTES"| Routes["src/api/apiRoutes.ts"]
  Adapter --> Client["src/api/apiClient.ts"]
  Client --> Errors["src/api/apiError.ts (ApiError normalization)"]
  Client -->|"VITE_API_MODE=mock"| Mock["src/api/mockApiTransport.ts (sample DTOs)"]
  Client -->|"VITE_API_MODE=live"| Live["fetch() -> Back-end HTTP API"]
```

Currently, `src/App.tsx` injects `defaultSampleQueryService` directly into `QueryServiceProvider`. While the `FactoryQueryService` interface already decouples pages from the data source, there is no HTTP client, no DTO mapping layer, no centralized route registry, no extracted API error handler, and no API contract document for the back-end team.

## Goals / Non-Goals

**Goals:**
- Route all data queries through a single `apiClient` that supports pluggable `ApiTransport` (`mockApiTransport` vs `fetchApiTransport`).
- Keep all API paths in `src/api/apiRoutes.ts` so replacing or versioning routes requires editing only one file.
- Isolate all HTTP/network/payload error parsing and normalization in `src/api/apiError.ts`.
- Keep mock responses in the exact API DTO format (snake_case JSON matching Django/REST conventions and `docs/api-contract.md`) so the DTO-to-domain mappers are actively exercised even in mock mode.
- Provide `docs/api-contract.md` and `.env.example` so back-end engineers and front-end engineers share one source of truth.

**Non-Goals:**
- Changing the visual layout or user workflows of the seven pages.
- Implementing authentication token refresh or write endpoints (those can plug into `apiClient` headers and `apiRoutes.ts` when added).

## Decisions

### 1. Dedicated API Route Registry (`src/api/apiRoutes.ts`)

Store base URL resolution and typed path builders in `src/api/apiRoutes.ts`:
- `getApiBaseUrl()`: reads `import.meta.env.VITE_API_BASE_URL` (defaults to `''` for same-origin or mock mode).
- `API_ROUTES`:
  - `factories.list()`: `/api/v1/factories`
  - `factories.detail(factoryId)`: `/api/v1/factories/${encodeURIComponent(factoryId)}`
  - `factories.sales(factoryId)`: `/api/v1/factories/${encodeURIComponent(factoryId)}/sales`
  - `exchanges.detail(exchangeId)`: `/api/v1/exchanges/${encodeURIComponent(exchangeId)}`
  - `factories.sensors(factoryId)`: `/api/v1/factories/${encodeURIComponent(factoryId)}/sensors`
  - `factories.sensorDetail(factoryId, sensorId)`: `/api/v1/factories/${encodeURIComponent(factoryId)}/sensors/${encodeURIComponent(sensorId)}`
  - `factories.sensorLogs(factoryId, sensorId)`: `/api/v1/factories/${encodeURIComponent(factoryId)}/sensors/${encodeURIComponent(sensorId)}/logs`
  - `factories.employees(factoryId)`: `/api/v1/factories/${encodeURIComponent(factoryId)}/employees`

### 2. Extracted API Error Handling (`src/api/apiError.ts`)

Define `ApiError` (extending `Error`) with:
- `code`: `'NETWORK_ERROR' | 'TIMEOUT' | 'BAD_REQUEST' | 'UNAUTHORIZED' | 'FORBIDDEN' | 'NOT_FOUND' | 'SERVER_ERROR' | 'INVALID_RESPONSE' | 'UNKNOWN_ERROR'`
- `status: number | null`
- `details?: unknown`

Provide pure helpers:
- `parseHttpErrorResponse(status, body)`: parses `{ code, message, details }` envelope or falls back to status-based messages.
- `normalizeApiError(error)`: converts `TypeError` (network failure), `AbortError` (timeout), or unknown errors into `ApiError`.
- `isNotFoundError(error)`: returns `true` when `error instanceof ApiError && error.code === 'NOT_FOUND'`.
- `getApiErrorMessage(error)`: returns a concise, user-safe message for `QueryStateView`.

### 3. Transport Abstraction & Mock-to-Live Cutover

Define `ApiTransport`:
```ts
export interface ApiRequest {
  readonly method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  readonly path: string;
  readonly headers?: Readonly<Record<string, string>>;
  readonly body?: unknown;
  readonly signal?: AbortSignal;
}

export interface ApiResponse {
  readonly status: number;
  readonly ok: boolean;
  readonly data: unknown;
}

export type ApiTransport = (request: ApiRequest) => Promise<ApiResponse>;
```

- `createFetchTransport(baseUrl, timeoutMs)`: executes `fetch(baseUrl + request.path, ...)`, handles timeouts via `AbortController`, parses JSON safely, and returns `ApiResponse` (or throws normalized `ApiError` on network/timeout failure).
- `createMockApiTransport(dataset)`: matches incoming `request.path` against the route patterns defined from `API_ROUTES` and returns realistic HTTP status codes (`200`, `404` with error envelope) and snake_case JSON DTOs matching `docs/api-contract.md`.
- `createApiClient(transport)`: runs `transport(request)`, inspects `response.ok`, throws `parseHttpErrorResponse(response.status, response.data)` on non-2xx responses, and returns typed DTOs.
- `createApiFactoryQueryService(apiClient)`: implements `FactoryQueryService` by calling `apiClient.get(...)` with `API_ROUTES` and mapping DTOs to domain types; catches `isNotFoundError` on single-record endpoints (`getFactoryById`, `getExchangeById`, `getSensorById`) to return `null`.

### 4. Back-End API Contract (`docs/api-contract.md`)

Document all 8 read endpoints in `docs/api-contract.md` with:
- Base URL & headers
- Standard JSON error envelope (`{ "code": string, "message": string, "details"?: object }`)
- HTTP status code table (`200`, `400`, `401`, `403`, `404`, `500`)
- Request/response TypeScript interfaces, field tables, and copy-pasteable JSON examples for every endpoint
- Front-end cutover guide (`VITE_API_MODE=live`, `VITE_API_BASE_URL`, and `src/api/apiRoutes.ts`)

## Risks / Trade-offs

- **Route pattern coupling in mock transport**: To guarantee that editing `src/api/apiRoutes.ts` never breaks mock mode, `mockApiTransport` matches paths using the route builders / shared route constants from `apiRoutes.ts` rather than duplicating path literals.
- **Backward compatibility with existing tests**: Existing tests that inject `createSampleQueryService` or `createFailingQueryService` directly via `<App queryService={...} />` will continue to work unchanged, while new tests verify `apiRoutes`, `apiError`, `apiClient`, `mockApiTransport`, and `apiFactoryQueryService` in both mock and live-fetch modes.
