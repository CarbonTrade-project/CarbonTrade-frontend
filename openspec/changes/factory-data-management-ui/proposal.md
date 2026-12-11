# Proposal

## Why

The current `carbon-frontend` application only supports read-only inspection of sensors, sensor logs, and employee lists (aside from adding pre-registered employee accounts to a factory). To support day-to-day factory operations aligned with the CarbonTrade ER model, authorized factory staff need editing interfaces to manage individual records according to their role: Employees must be able to operate sensor logs and verify/resolve anomalies, while Factory Owners need full operational control over sensors, employees (including internal company-employee status), and all employee-level log and anomaly actions.

## What Changes

- **Sensor Log & Anomaly Editing (Employee + Factory Owner for authorized factory)**:
  - Add data-entry and editing controls on the Sensor Log page to create and edit individual sensor log entries (`id`, `timestamp`, `text`).
  - Introduce the **Anomaly** (`異常`) domain entity matching the ER model (`id`, `type`, `description`, `resolutionStatus`, linked `logIds`, and handling `handlerEmployeeIds`) with realistic sample/test anomaly records.
  - Provide UI controls on sensor logs and anomalies for authorized Employees and Factory Owners to inspect anomalies discovered from logs, create/edit anomaly records, and confirm or update whether each anomaly has been resolved (`unresolved` / `in-progress` / `resolved`), recording the handling employee.
- **Sensor Management (Factory Owner only for owned factory)**:
  - Add UI and service mutations to **create new sensors** on the Sensor List page (`id`, `manufacturer`, `model`, `measurementRange`, `notes`) and **edit/adjust existing sensors** (and remove sensors if needed) on the Sensor List / Sensor Details pages.
  - Ensure Employees assigned to the factory can view sensors and operate logs/anomalies, but cannot create, edit, or delete sensor configurations.
- **Employee Management & Company Affiliation (Factory Owner only for owned factory)**:
  - Extend `EmployeeRecord` with `isCompanyEmployee` (`boolean`, representing whether the person is an internal company employee vs. external contractor/personnel) with sample data covering both cases.
  - Expand the Employees page for the Factory Owner to **edit individual employee details** (`name`, `jobTitle`, `telephone`, `isCompanyEmployee`), **toggle company-employee status**, **create/add employees**, and **remove employees** from their owned factory.
- **Swappable Mutation Service & Mock API Support**:
  - Extend the API client/transport layer (`POST`, `PATCH`/`PUT`, `DELETE`) and mock API transport with in-memory mutation persistence so all edit workflows work end-to-end without a live back-end, while remaining ready for live HTTP API integration.

## Capabilities

### New Capabilities

- `sensor-log-anomaly-management`: Create and edit sensor log entries, display seeded anomaly test data linked to logs, and confirm/update anomaly resolution status and handling employee for authorized factory Employees and Factory Owners.
- `sensor-management`: Create, adjust (edit), and remove sensors within a factory, restricted exclusively to the Factory Owner of that factory.
- `employee-management`: Manage individual factory employee records—including editing contact info, managing whether an employee belongs to the company (`isCompanyEmployee`), adding employees, and removing employees—restricted exclusively to the Factory Owner of that factory.

### Modified Capabilities

<!-- None: no synced specs exist in openspec/specs/ yet. -->

## Impact

- **Model & Types**: `src/model/types.ts`, `src/model/queryInterface.ts`, `src/model/sampleDataSource.ts`, `src/model/membershipStore.ts`.
- **API Layer**: `src/api/apiClient.ts`, `src/api/apiRoutes.ts`, `src/api/apiDtos.ts`, `src/api/mockApiTransport.ts`, `src/api/apiFactoryQueryService.ts`, `docs/api-contract.md`.
- **Pages & Components**:
  - `src/pages/sensor-list/` (owner-only Add Sensor form and quick edit/delete actions)
  - `src/pages/sensor-details/` (owner-only Edit Sensor form)
  - `src/pages/sensor-log/` (Employee & Owner log create/edit form + Anomaly panel with test data and resolution confirmation controls)
  - `src/pages/employee-list/` (owner-only Edit Employee / `isCompanyEmployee` toggle / Remove Employee controls alongside existing Add Employee flow)
- **Tests**: Unit and integration tests covering role-based permissions (Employee vs. Factory Owner vs. unauthorized user), log/anomaly CRUD and resolution confirmation, sensor creation/adjustment, and employee management.
