## 1. API route registry and error handling

- [x] 1.1 Create `src/api/apiRoutes.ts` defining `getApiBaseUrl()`, `getApiMode()`, and centralized `API_ROUTES` path builders for all factory, sale, exchange, sensor, sensor log, and employee endpoints.
- [x] 1.2 Create `src/api/apiError.ts` implementing the `ApiError` class, HTTP error envelope parser, network/timeout error normalizer, `isNotFoundError`, and user-facing message helper.
- [x] 1.3 Define API request/response DTO types and DTO-to-domain mappers in `src/api/apiDtos.ts`.

## 2. API client, mock transport, and query service adapter

- [x] 2.1 Create `src/api/apiClient.ts` with the `ApiTransport` interface, `createFetchTransport`, and `createApiClient` integrating `apiError.ts`.
- [x] 2.2 Create `src/api/mockApiTransport.ts` returning sample DTO responses (200 and 404 error envelopes) matched against `API_ROUTES`.
- [x] 2.3 Create `src/api/apiFactoryQueryService.ts` implementing `FactoryQueryService` on top of `apiClient` and `API_ROUTES`, and update `src/App.tsx` to use it by default (switching between `mock` and `live` via `VITE_API_MODE` / `VITE_API_BASE_URL`).

## 3. Back-end API documentation and configuration

- [x] 3.1 Create `docs/api-contract.md` documenting all endpoints, HTTP methods, paths, status codes, error envelopes, field definitions, sample JSON payloads, and mock-to-live cutover instructions.
- [x] 3.2 Create `.env.example` documenting `VITE_API_MODE` (`mock` / `live`) and `VITE_API_BASE_URL`.

## 4. Tests and verification

- [x] 4.1 Add unit and integration tests for `apiRoutes.ts`, `apiError.ts` (404, 500, backend error envelope, network/timeout failures), `apiClient.ts` (both mock transport and mocked `fetch` live transport), and `apiFactoryQueryService.ts`.
- [x] 4.2 Run `npm test`, `npm run lint`, and `npm run build`, and verify all seven pages work through the mock API client in a browser.
