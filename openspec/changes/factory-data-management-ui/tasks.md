# Tasks

## 1. Domain Model, Seed Data & Permission Helpers

- [x] 1.1 Extend `src/model/types.ts` with `AnomalyResolutionStatus`, `AnomalyRecord`, `isCompanyEmployee` on `EmployeeRecord`, and input types for sensor, sensor-log, anomaly, and employee mutations; verify TypeScript compiles cleanly with `npx tsc --noEmit`.
- [x] 1.2 Add `canOperateFactoryLogs` and `canManageFactoryAssets` helpers in `src/model/authTypes.ts` and `removeEmployee` in `src/model/membershipStore.ts`; update `src/model/sampleAuthService.ts` so seeded and added employees carry `isCompanyEmployee` and verify existing tests pass.
- [x] 1.3 Seed realistic anomaly test records (covering `unresolved`, `in-progress`, and `resolved` states linked to sensor logs and handling employees) and mixed `isCompanyEmployee` employee records in `src/model/sampleDataSource.ts`, cloning dataset arrays inside `createSampleQueryService` for isolated in-memory mutations; verify via unit tests.

## 2. API Client, Routes, DTOs & Mock Transport Mutations

- [x] 2.1 Add `patch` and `delete` methods to `ApiClient` in `src/api/apiClient.ts`, add anomaly/mutation route templates to `src/api/apiRoutes.ts`, and add anomaly/employee DTO mappers in `src/api/apiDtos.ts`; verify with `src/api/api.test.ts`.
- [x] 2.2 Extend `FactoryQueryService` (`src/model/queryInterface.ts`), `createSampleQueryService` (`src/model/sampleDataSource.ts`), `createMockApiTransport` (`src/api/mockApiTransport.ts`), and `createApiFactoryQueryService` (`src/api/apiFactoryQueryService.ts`) to support `getAnomaliesBySensor`, sensor CRUD, sensor-log create/update, anomaly create/update, and employee create/update/delete; add API mutation tests in `src/api/api.test.ts` and verify they pass.
- [x] 2.3 Update `docs/api-contract.md` with the new anomaly and mutation endpoints (`POST`/`PATCH`/`DELETE`), request/response DTO schemas, and back-end `403` authorization requirements; verify routes match `src/api/apiRoutes.ts`.

## 3. Sensor Log & Anomaly Management UI (Employee + Owner)

- [x] 3.1 Update `src/pages/sensor-log/useSensorLogController.ts` to load sensor anomalies alongside logs and expose create/edit log and create/update/confirm-resolution anomaly actions gated by `canOperateFactoryLogs`; verify controller behavior in tests.
- [x] 3.2 Add log creation and inline editing UI to `src/pages/sensor-log/SensorLogPage.tsx` and `src/pages/sensor-log/SensorLogTable.tsx` with validation for empty log text; verify authorized Employee and Owner can create and edit logs.
- [x] 3.3 Create `src/pages/sensor-log/AnomalyPanel.tsx` and integrate it into `SensorLogPage.tsx` to display seeded anomaly test data, create new anomalies linked to logs, and confirm/update anomaly resolution status (`unresolved` / `in-progress` / `resolved`) with handling employee attribution; add UI tests in `src/auth.test.tsx` (or a dedicated test file) verifying Employee and Owner workflows.

## 4. Sensor Management UI (Owner Only)

- [x] 4.1 Create `src/pages/sensor-list/AddSensorForm.tsx` and update `useSensorListController.ts` and `SensorListPage.tsx` so only the Factory Owner (`canManageFactoryAssets`) sees and can submit the Add Sensor form (with duplicate ID validation); verify Employee does not see the form.
- [x] 4.2 Create `src/pages/sensor-details/EditSensorForm.tsx` and update `useSensorDetailsController.ts` and `SensorDetailsPage.tsx` so only the Factory Owner can edit sensor metadata (manufacturer, model, measurement range, notes) and delete a sensor with confirmation; add UI tests verifying Owner CRUD and Employee read-only restriction.

## 5. Employee Management & Company Affiliation UI (Owner Only)

- [x] 5.1 Update `src/pages/employee-list/EmployeeTable.tsx` to display each employee's company affiliation (`isCompanyEmployee`: Company employee vs. External personnel) and, when `canManageFactoryAssets` is true, provide inline Edit (name, job title, telephone, `isCompanyEmployee` toggle) and Remove controls.
- [x] 5.2 Update `src/pages/employee-list/useEmployeeListController.ts`, `AddEmployeeForm.tsx`, and `EmployeeListPage.tsx` to support creating/adding employees with `isCompanyEmployee`, saving employee edits, and removing employees (syncing `membershipStore` so removed employee accounts lose factory access); add UI tests verifying Owner management and Employee read-only restriction.

## 6. Styling & End-to-End Verification

- [x] 6.1 Add minimalist International Style CSS rules in `src/App.css` for inline edit rows, anomaly status badges (`unresolved`, `in-progress`, `resolved`), company-affiliation badges, and action buttons; verify layout builds cleanly with `npm run build`.
- [x] 6.2 Run full test suite (`npm test -- --run`) and production build (`npm run build`) and verify all unit and integration tests pass with zero TypeScript or build errors.
