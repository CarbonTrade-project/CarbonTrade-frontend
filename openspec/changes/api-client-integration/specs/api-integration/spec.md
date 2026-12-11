## Purpose

Transition the front-end data layer to an API-first architecture with centralized route definitions, extracted error handling, mock-to-live transport switching, and a back-end API contract document.

## ADDED Requirements

### Requirement: Centralized API route configuration

All API endpoint paths and base URL resolution MUST be defined in a single dedicated route file (`src/api/apiRoutes.ts`). API services and pages MUST NOT hardcode endpoint URL strings.

#### Scenario: Change a back-end endpoint path

- **WHEN** A developer updates an endpoint path builder in `src/api/apiRoutes.ts` (for example changing `/api/v1/factories/:id/sales` to `/api/v2/buildings/:id/trades`).
- **THEN** Both the live HTTP client and the mock API transport resolve requests against the updated route without modifying any page component or service logic.

### Requirement: Extracted API error handling

All API errors (HTTP 4xx/5xx responses, malformed payloads, network failures, and timeouts) MUST be normalized by a dedicated error handling module (`src/api/apiError.ts`) into a structured `ApiError` with error code, HTTP status, and user-readable message. Pages and controllers MUST NOT parse raw `Response` objects or HTTP status codes directly.

#### Scenario: Distinguish 404 Not Found from server or network failure

- **WHEN** An endpoint returns HTTP `404` for an unknown factory, exchange, or sensor ID, versus HTTP `500` or a network failure.
- **THEN** `apiError.ts` classifies `404` via `isNotFoundError` so the service returns `null` (triggering the record-not-found UI), while `500` or network errors are normalized into an `ApiError` with a clear read-failure message.

#### Scenario: Parse structured back-end error envelope

- **WHEN** An API response fails with a JSON body `{ "code": "SERVICE_UNAVAILABLE", "message": "Database maintenance in progress" }`.
- **THEN** `apiError.ts` extracts the code and message into `ApiError` and surfaces a consistent user-friendly message.

### Requirement: API client with seamless mock-to-live switching

The front end MUST implement `FactoryQueryService` via an API client (`apiFactoryQueryService.ts`) that consumes typed API DTOs and maps them to domain models. While the back end is unavailable, a mock transport MUST return sample DTO responses matching the exact API contract. Switching between mock mode and live HTTP mode MUST require only changing environment configuration (`VITE_API_MODE` and `VITE_API_BASE_URL`).

#### Scenario: Run in mock API mode without a back-end server

- **WHEN** `VITE_API_MODE` is unset or set to `mock`.
- **THEN** All seven pages load sample data through `apiFactoryQueryService` -> `apiClient` -> `mockApiTransport` using the routes in `apiRoutes.ts`, returning the same factory balances, sales, exchanges, sensors, logs, and employees as before.

#### Scenario: Switch to live HTTP mode

- **WHEN** `VITE_API_MODE` is set to `live` and `VITE_API_BASE_URL` points to a back-end host.
- **THEN** `apiClient` sends HTTP `GET` requests via `fetch` to the configured `API_ROUTES` URLs, maps the JSON DTO responses to domain models, and handles HTTP/network errors via `apiError.ts` without any code changes to pages.

### Requirement: Back-end API contract documentation

The repository MUST include an API documentation file (`docs/api-contract.md`) for the back-end team that specifies every endpoint consumed by the front end.

#### Scenario: Back-end developer implements endpoints from the documentation

- **WHEN** A back-end developer opens `docs/api-contract.md`.
- **THEN** The document lists the base URL convention, standard error response format, HTTP status codes, and for every endpoint: HTTP method, path matching `src/api/apiRoutes.ts`, path parameters, JSON response schema, field semantics (including non-computed carbon balance and payment status values), and sample JSON responses.
