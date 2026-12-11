# Design

## Context

`carbon-frontend` currently separates read-only data queries (`FactoryQueryService` backed by `ApiClient` + `mockApiTransport` / `fetchTransport`) from authentication and employee assignment (`AuthService` + `EmployeeMembershipStore`). Access control already distinguishes unauthenticated visitors, Employees assigned to specific factories (`assignedFactoryIds`), and Factory Owners (`ownedFactoryIds`).

See `proposal.md` for motivation and `specs/` for the full behavioral requirements.

## Goals / Non-Goals

**Goals:**
- Model the ER diagram's **Anomaly** (`異常`) entity and relationships (`日誌` M:N `發現` `異常`, `員工` M:N `處理` `異常`), and extend `EmployeeRecord` with `isCompanyEmployee`.
- Extend the service and API client layers (`POST`, `PATCH`, `DELETE`) so sensor log/anomaly editing, sensor CRUD, and employee management work seamlessly in both `mock` mode (in-memory stateful mutations) and `live` HTTP API mode.
- Enforce role-based UI controls and service-level permission checks:
  - **Assigned Employee** (for `factoryId`): create/edit sensor logs, view/create/edit anomalies, confirm/update anomaly resolution status.
  - **Factory Owner** (for `factoryId`): all Employee capabilities, plus create/edit/delete sensors, and create/add/edit/remove employees (including `isCompanyEmployee`).
- Preserve the existing International Style minimalist aesthetic and per-page MVC folder structure (`Page` + `Controller hook` + presentational subcomponents).

**Non-Goals:**
- Back-end server implementation, real database migrations, or JWT token validation on the server (back-end enforcement is documented in `docs/api-contract.md`).
- Editing carbon trading sale records, exchange metadata, or factory carbon balances.
- Real-time WebSocket streaming of sensor readings (`感測器資料`).

## Decisions

### 1. Domain Model Extensions (`src/model/types.ts`)

- **`AnomalyResolutionStatus`**: `'unresolved' | 'in-progress' | 'resolved'`
- **`AnomalyRecord`**:
  ```ts
  export interface AnomalyRecord {
    readonly id: string;
    readonly factoryId: string;
    readonly sensorId: string;
    readonly type: string;
    readonly description: string;
    readonly resolutionStatus: AnomalyResolutionStatus;
    readonly logIds: readonly string[];
    readonly handlerEmployeeIds: readonly string[];
  }
  ```
  *Rationale*: Captures all attributes from the ER diagram (`異常編號`, `異常類型`, `異常描述`, `處理情況`) and both M:N relationships (`發現` via `logIds`, `處理` via `handlerEmployeeIds`) while remaining serializable as flat JSON DTOs.
  *Alternative considered*: Nesting anomalies inside each `SensorLogEntry`. Rejected because the ER relationship between `日誌` and `異常` is M:N (one anomaly may be discovered across multiple log entries).
- **`EmployeeRecord`**: Add `readonly isCompanyEmployee: boolean` (default `true` for existing internal staff, with seeded external contractor/vendor examples set to `false`).

### 2. Extending `FactoryQueryService` vs. Separate Mutation Interface

Extend `FactoryQueryService` (in `src/model/queryInterface.ts`) with optional or standard mutation methods and anomaly queries:
- Queries:
  - `getAnomaliesBySensor(factoryId: string, sensorId: string): Promise<readonly AnomalyRecord[]>`
- Sensor Log & Anomaly mutations (Employee + Owner for `factoryId`):
  - `createSensorLog(factoryId: string, sensorId: string, input: CreateSensorLogInput): Promise<SensorLogEntry>`
  - `updateSensorLog(factoryId: string, sensorId: string, logId: string, input: UpdateSensorLogInput): Promise<SensorLogEntry>`
  - `createAnomaly(factoryId: string, sensorId: string, input: CreateAnomalyInput): Promise<AnomalyRecord>`
  - `updateAnomaly(factoryId: string, sensorId: string, anomalyId: string, input: UpdateAnomalyInput): Promise<AnomalyRecord>`
- Sensor mutations (Owner only for `factoryId`):
  - `createSensor(factoryId: string, input: CreateSensorInput): Promise<SensorDetails>`
  - `updateSensor(factoryId: string, sensorId: string, input: UpdateSensorInput): Promise<SensorDetails>`
  - `deleteSensor(factoryId: string, sensorId: string): Promise<void>`
- Employee mutations (Owner only for `factoryId`):
  - `createEmployee(factoryId: string, input: CreateEmployeeInput): Promise<EmployeeRecord>`
  - `updateEmployee(factoryId: string, employeeId: string, input: UpdateEmployeeInput): Promise<EmployeeRecord>`
  - `deleteEmployee(factoryId: string, employeeId: string): Promise<void>`

*Rationale*: Keeping queries and mutations on the same service instance ensures the mock transport's mutable in-memory dataset stays consistent between writes and subsequent reads without needing extra synchronization stores.
*Alternative considered*: Creating a separate `FactoryMutationService`. Rejected because `mockApiTransport` would then need a shared mutable store passed between two separate services, adding boilerplate with no architectural benefit.

### 3. API Routes & Mock Transport Stateful Mutations

Add `patch<T>` and `delete<T>` helpers to `ApiClient` (`src/api/apiClient.ts`) and extend `API_ROUTE_TEMPLATES` (`src/api/apiRoutes.ts`):
- `POST /api/v1/factories/:factoryId/sensors`
- `PATCH /api/v1/factories/:factoryId/sensors/:sensorId`
- `DELETE /api/v1/factories/:factoryId/sensors/:sensorId`
- `POST /api/v1/factories/:factoryId/sensors/:sensorId/logs`
- `PATCH /api/v1/factories/:factoryId/sensors/:sensorId/logs/:logId`
- `GET /api/v1/factories/:factoryId/sensors/:sensorId/anomalies`
- `POST /api/v1/factories/:factoryId/sensors/:sensorId/anomalies`
- `PATCH /api/v1/factories/:factoryId/sensors/:sensorId/anomalies/:anomalyId`
- `POST /api/v1/factories/:factoryId/employees`
- `PATCH /api/v1/factories/:factoryId/employees/:employeeId`
- `DELETE /api/v1/factories/:factoryId/employees/:employeeId`

In `createSampleQueryService`, clone the incoming `SampleDataset` arrays into mutable internal arrays so every `POST`/`PATCH`/`DELETE` updates the in-memory state cleanly without mutating the exported `DEFAULT_SAMPLE_DATASET` constant across tests. When `deleteEmployee` removes an employee ID that exists in `membershipStore`, also remove it from `membershipStore` (adding a `removeEmployee(factoryId, employeeId)` method to `EmployeeMembershipStore`) so account-level factory access stays synchronized.

### 4. Role-Based Permission Helpers (`src/model/authTypes.ts`)

Add explicit capability helpers so pages, controllers, and tests share one source of truth:
- `canOperateFactoryLogs(user, factoryId)`: `canAccessFactoryInternalData(user, factoryId)` (assigned Employee OR Owner of `factoryId`).
- `canManageFactoryAssets(user, factoryId)`: `Boolean(user && user.role === 'owner' && user.ownedFactoryIds.includes(factoryId))` (Owner of `factoryId` only — gates Sensor CRUD and Employee CRUD).

### 5. Page UI Integration

- **`SensorLogPage` (`src/pages/sensor-log/`)**:
  - Add a **Log Editor** form (create new log entry + inline edit mode on existing rows in `SensorLogTable`).
  - Add an **Anomalies** section (`AnomalyPanel.tsx`) displaying anomalies discovered for the sensor, with seeded test data (e.g., `ANM-101` unresolved CO2 spike linked to `LOG-101-1` / `LOG-101-2`, `ANM-102` resolved calibration drift, etc.), quick status confirmation controls (`unresolved` / `in-progress` / `resolved`), automatic attachment of the current user as handler when updating resolution, and a form to report a new anomaly linked to one or more log entries.
- **`SensorListPage` (`src/pages/sensor-list/`) & `SensorDetailsPage` (`src/pages/sensor-details/`)**:
  - When `canManageFactoryAssets` is true:
    - `SensorListPage` renders `AddSensorForm.tsx` above the sensor table.
    - `SensorDetailsPage` renders an Edit toggle / `EditSensorForm.tsx` and a Delete Sensor action with confirmation.
- **`EmployeeListPage` (`src/pages/employee-list/`)**:
  - `EmployeeTable.tsx` adds a **Company affiliation** column displaying `Company employee` vs. `External personnel` based on `isCompanyEmployee`.
  - When `canManageFactoryAssets` is true:
    - Each row in `EmployeeTable.tsx` supports inline Edit (name, job title, telephone, `isCompanyEmployee` checkbox/toggle) and Remove.
    - Keep `AddEmployeeForm.tsx` for assigning registered Employee accounts, and allow setting `isCompanyEmployee` or creating a direct employee record.

## Risks / Trade-offs

- **Client-side permission checks in mock mode** → In `mock` mode, permission enforcement happens in the front-end controllers and `AuthService`. In `live` mode, the back-end MUST enforce identical `owner` vs. `employee` + `factoryId` checks on every mutation endpoint (`403 Forbidden`) as documented in `docs/api-contract.md`.
- **Test isolation with mutable mock state** → Cloning `SampleDataset` inside `createSampleQueryService` prevents mutations in one test from leaking into other tests, as long as tests that mutate data create an isolated service instance rather than mutating `defaultSampleQueryService`.
- **Removing a seeded employee** → Removing an employee from `F-101` should remove them from both the cloned dataset list and `EmployeeMembershipStore` so they disappear immediately and lose access if tied to an account.
