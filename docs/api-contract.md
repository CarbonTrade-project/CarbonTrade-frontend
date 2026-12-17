# CarbonTrade Front-End API Contract

This document defines the HTTP API contract expected by `carbon-frontend`.
All endpoint paths are centralized in `src/api/apiRoutes.ts`, all DTO definitions live in `src/api/apiDtos.ts`, and all error normalization lives in `src/api/apiError.ts`.

The app uses the live API by default, including in development when no `dataset` query parameter is set. Development fixtures are opt-in with `?dataset=mock`, `?dataset=large`, `?dataset=secondary`, or `?dataset=error`; production builds always use the live API and exclude those fixtures. See [development test URLs](development-test-urls.md) for direct links.

---

## 1. General Conventions

- **Base URL**: Configured via `VITE_API_BASE_URL` (e.g., `http://127.0.0.1:8000`).
- **Route Prefix**: `/api/v1` (all paths are defined in `src/api/apiRoutes.ts`).
- **Headers**:
  - Request: `Accept: application/json` (and `Content-Type: application/json` for requests with bodies). Browser requests include credentials.
  - Response: `Content-Type: application/json; charset=utf-8`
- **Authentication Cookie**: Login and registration responses MUST set the JWT with `Set-Cookie` using `HttpOnly; Secure; SameSite=Lax; Path=/`. The browser stores and sends it; the front end never reads or writes the JWT. Logout MUST expire the cookie.
- **Authentication**: The client sends requests with browser credentials enabled. The live API MUST set and clear an HttpOnly JWT cookie during login/logout. The front end does not read the production token. The mock login flow issues a short lived, non HttpOnly JWT shaped cookie for local API simulation only.
- **Field Naming**: `snake_case` JSON properties.
- **Carbon Balance Semantics**: `carbon_balance` MUST return the exact remaining carbon allowance stored in the factory record. The front end displays this value as-is and does not calculate or deduct sales from it.
- **List Envelope**: Collection endpoints return `{ "items": [...] }`.

---

## 2. Standard Error Envelope & HTTP Status Codes

Non-2xx responses SHOULD return a JSON error body matching:

```json
{
  "code": "NOT_FOUND",
  "message": "Factory \"F-999\" does not exist.",
  "details": {}
}
```

| HTTP Status | Client Error Code (`ApiError.code`) | Front-End Behavior |
|---|---|---|
| `200` / `201` / `204` | — | Success; response payload mapped to domain models (`204` for `DELETE`). |
| `400` / `422` | `BAD_REQUEST` | Displays read failure message with server `message`. |
| `401` | `UNAUTHORIZED` | Clears the current login in every open tab and returns the user to the public factory page. |
| `403` | `FORBIDDEN` | Displays permission denied message. |
| `404` | `NOT_FOUND` | Single-record lookups resolve to `null` and show "Record not found" with a back link. |
| `500`–`599` | `SERVER_ERROR` | Displays read failure alert (`role="alert"`), distinct from empty results. |

---

## 3. Endpoints

### 3.1 Authentication

- `GET /api/v1/auth/me`: return the authenticated user DTO; return `401` when the cookie is missing, expired, or invalid.
- `POST /api/v1/auth/login`: accept `{ "username": "...", "password": "..." }`, set the JWT cookie, and return the authenticated user DTO.
- `POST /api/v1/auth/register`: create the account, set the JWT cookie, and return the authenticated user DTO.
- `POST /api/v1/auth/logout`: invalidate the session and expire the JWT cookie.
- Authenticated user DTO fields: `user_id`, `username`, `display_name`, `role`, `owned_factory_ids`, `assigned_factory_ids`, and optional `job_title` / `telephone`.

The mock data transport contains fixture data and does not issue, validate, or store authentication tokens. Authentication always uses the HTTP auth service.

### 3.2 List All Factories

- **Method & Path**: `GET /api/v1/factories`
- **Route Key**: `API_ROUTES.factories.list()`
- **Response (`200 OK`)**:

```json
{
  "items": [
    {
      "factory_id": "F-101",
      "name": "North Harbor Plant",
      "carbon_balance": 1420,
      "latest_sale": {
        "transaction_time": "2026-11-28 16:40",
        "quantity_sold": 120
      }
    },
    {
      "factory_id": "F-103",
      "name": "Tainan Solar Annex",
      "carbon_balance": 540,
      "latest_sale": null
    }
  ]
}
```

| Field | Type | Description |
|---|---|---|
| `factory_id` | `string` | Unique factory / building identifier. |
| `name` | `string` | Factory display name. |
| `carbon_balance` | `number` | Remaining carbon allowance from the factory record. |
| `latest_sale` | `object \| null` | Summary of the sale with the latest `transaction_time`, or `null` if no sales exist. |
| `latest_sale.transaction_time` | `string` | Transaction timestamp (`YYYY-MM-DD HH:mm` or ISO-8601). |
| `latest_sale.quantity_sold` | `number` | Quantity sold in the latest sale. |

---

### 3.3 Get Factory Detail

- **Method & Path**: `GET /api/v1/factories/:factoryId`
- **Route Key**: `API_ROUTES.factories.detail(factoryId)`
- **Path Parameters**: `factoryId` (`string`)
- **Response (`200 OK`)**:

```json
{
  "factory_id": "F-101",
  "name": "North Harbor Plant",
  "carbon_balance": 1420,
  "latest_sale": {
    "transaction_time": "2026-11-28 16:40",
    "quantity_sold": 120
  }
}
```

- **Not Found (`404 Not Found`)**: Returns standard error envelope with `code: "NOT_FOUND"`.

---

### 3.4 List Sale Records for a Factory

- **Method & Path**: `GET /api/v1/factories/:factoryId/sales`
- **Route Key**: `API_ROUTES.factories.sales(factoryId)`
- **Path Parameters**: `factoryId` (`string`)
- **Response (`200 OK`)**:

```json
{
  "items": [
    {
      "sale_id": "TR-1003",
      "factory_id": "F-101",
      "transaction_time": "2026-11-28 16:40",
      "quantity_sold": 120,
      "unit_price": 43.5,
      "currency": "EUR",
      "payment_status": "pending",
      "exchange_id": "EX-EU",
      "exchange_name": "European Carbon Exchange"
    }
  ]
}
```

| Field | Type | Description |
|---|---|---|
| `sale_id` | `string` | Unique sale record identifier. |
| `factory_id` | `string` | Owning factory identifier (MUST match `:factoryId`). |
| `transaction_time` | `string` | Transaction timestamp, recommended sorted newest first. |
| `quantity_sold` | `number` | Quantity sold. |
| `unit_price` | `number` | Unit price in the exchange's currency. |
| `currency` | `string` | ISO currency code from the exchange (e.g., `EUR`, `TWD`, `SGD`). |
| `payment_status` | `"pending" \| "received"` | Payment status read from its own field. |
| `exchange_id` | `string` | Exchange reference identifier. |
| `exchange_name` | `string` | Exchange display name. |

---

### 3.5 Get Exchange Detail

- **Method & Path**: `GET /api/v1/exchanges/:exchangeId`
- **Route Key**: `API_ROUTES.exchanges.detail(exchangeId)`
- **Path Parameters**: `exchangeId` (`string`)
- **Response (`200 OK`)**:

```json
{
  "exchange_id": "EX-EU",
  "name": "European Carbon Exchange",
  "country": "Germany",
  "currency": "EUR"
}
```

- **Not Found (`404 Not Found`)**: Returns standard error envelope with `code: "NOT_FOUND"`.

---

### 3.6 List Sensors for a Factory

- **Method & Path**: `GET /api/v1/factories/:factoryId/sensors`
- **Route Key**: `API_ROUTES.factories.sensors(factoryId)`
- **Path Parameters**: `factoryId` (`string`)
- **Response (`200 OK`)**:

```json
{
  "items": [
    {
      "sensor_id": "S-101",
      "factory_id": "F-101",
      "manufacturer": "Siemens",
      "model": "QPA2062-CO2",
      "measurement_range": "0–2,000 ppm CO2",
      "notes": "Installed on main exhaust stack; last calibrated Q3 2026."
    }
  ]
}
```

---

### 3.7 Get Sensor Detail

- **Method & Path**: `GET /api/v1/factories/:factoryId/sensors/:sensorId`
- **Route Key**: `API_ROUTES.factories.sensorDetail(factoryId, sensorId)`
- **Path Parameters**: `factoryId` (`string`), `sensorId` (`string`)
- **Response (`200 OK`)**:

```json
{
  "sensor_id": "S-101",
  "factory_id": "F-101",
  "manufacturer": "Siemens",
  "model": "QPA2062-CO2",
  "measurement_range": "0–2,000 ppm CO2",
  "notes": "Installed on main exhaust stack; last calibrated Q3 2026."
}
```

- **Not Found (`404 Not Found`)**: Returned when either `factoryId` or `sensorId` does not exist, or the sensor does not belong to `factoryId`.

---

### 3.8 List Sensor Log Entries

- **Method & Path**: `GET /api/v1/factories/:factoryId/sensors/:sensorId/logs`
- **Route Key**: `API_ROUTES.factories.sensorLogs(factoryId, sensorId)`
- **Path Parameters**: `factoryId` (`string`), `sensorId` (`string`)
- **Response (`200 OK`)**:

```json
{
  "items": [
    {
      "log_id": "LOG-101-3",
      "sensor_id": "S-101",
      "timestamp": "2026-12-01 07:15",
      "text": "Firmware heartbeat normal; filter cartridge inspection scheduled."
    }
  ]
}
```

When a sensor has no log entries, return `200 OK` with `{ "items": [] }`.

---

### 3.9 List Employees for a Factory

- **Method & Path**: `GET /api/v1/factories/:factoryId/employees`
- **Route Key**: `API_ROUTES.factories.employees(factoryId)`
- **Path Parameters**: `factoryId` (`string`)
- **Response (`200 OK`)**:

```json
{
  "items": [
    {
      "employee_id": "E-101",
      "factory_id": "F-101",
      "name": "Lin Mei-Hua",
      "job_title": "Plant Operations Manager",
      "telephone": "02-2718-4401",
      "is_company_employee": true
    }
  ]
}
```

---

### 3.10 Sensor Mutations (Factory Owner Only — `403 Forbidden` for Employees / Non-Owners)

#### Create Sensor
- **Method & Path**: `POST /api/v1/factories/:factoryId/sensors`
- **Route Key**: `API_ROUTES.factories.sensors(factoryId)`
- **Authorization**: Factory Owner of `:factoryId` only (`403` otherwise).
- **Request Body**:
```json
{
  "sensor_id": "S-109",
  "manufacturer": "Siemens",
  "model": "QPA2062-CO2",
  "measurement_range": "0–2,000 ppm CO2",
  "notes": "Exhaust stack backup probe"
}
```
- **Response (`201 Created`)**: `SensorDetailsDto`. Returns `400` if `sensor_id` already exists in `:factoryId` or required fields are blank.

#### Update Sensor
- **Method & Path**: `PATCH /api/v1/factories/:factoryId/sensors/:sensorId`
- **Route Key**: `API_ROUTES.factories.sensorDetail(factoryId, sensorId)`
- **Authorization**: Factory Owner of `:factoryId` only (`403` otherwise).
- **Request Body**: `{ "manufacturer", "model", "measurement_range", "notes" }`
- **Response (`200 OK`)**: Updated `SensorDetailsDto`.

#### Delete Sensor
- **Method & Path**: `DELETE /api/v1/factories/:factoryId/sensors/:sensorId`
- **Route Key**: `API_ROUTES.factories.sensorDetail(factoryId, sensorId)`
- **Authorization**: Factory Owner of `:factoryId` only (`403` otherwise).
- **Response (`204 No Content`)**.

---

### 3.11 Sensor Log Mutations (Assigned Employee or Factory Owner — `403 Forbidden` otherwise)

#### Create Sensor Log Entry
- **Method & Path**: `POST /api/v1/factories/:factoryId/sensors/:sensorId/logs`
- **Route Key**: `API_ROUTES.factories.sensorLogs(factoryId, sensorId)`
- **Authorization**: Assigned Employee or Factory Owner of `:factoryId` (`403` otherwise).
- **Request Body**: `{ "timestamp": "2026-12-05 10:00", "text": "Routine check complete." }`
- **Response (`201 Created`)**: `SensorLogEntryDto`. Returns `400` if `timestamp` or `text` is blank.

#### Update Sensor Log Entry
- **Method & Path**: `PATCH /api/v1/factories/:factoryId/sensors/:sensorId/logs/:logId`
- **Route Key**: `API_ROUTES.factories.sensorLogDetail(factoryId, sensorId, logId)`
- **Authorization**: Assigned Employee or Factory Owner of `:factoryId` (`403` otherwise).
- **Request Body**: `{ "timestamp": "2026-12-05 10:15", "text": "Updated log content." }`
- **Response (`200 OK`)**: Updated `SensorLogEntryDto`.

---

### 3.12 Sensor Anomalies (Assigned Employee or Factory Owner — `403 Forbidden` otherwise)

#### List Anomalies for a Sensor
- **Method & Path**: `GET /api/v1/factories/:factoryId/sensors/:sensorId/anomalies`
- **Route Key**: `API_ROUTES.factories.sensorAnomalies(factoryId, sensorId)`
- **Authorization**: Assigned Employee or Factory Owner of `:factoryId` (`403` otherwise).
- **Response (`200 OK`)**:
```json
{
  "items": [
    {
      "anomaly_id": "E000000001",
      "factory_id": "F-101",
      "sensor_id": "S-101",
      "type": "資料範圍",
      "description": "Historical Electricity Load小於400",
      "handling_status": 1,
      "log_ids": ["LOG-101-2"],
      "handler_employee_ids": [],
      "updated_by": "USR-EMP-1"
    }
  ]
}
```

#### Create Anomaly
- **Method & Path**: `POST /api/v1/factories/:factoryId/sensors/:sensorId/anomalies`
- **Route Key**: `API_ROUTES.factories.sensorAnomalies(factoryId, sensorId)`
- **Authorization**: Assigned Employee or Factory Owner of `:factoryId` (`403` otherwise).
- **Request Body**: `{ "type", "description", "log_ids": ["LOG-101-2"], "handler_employee_ids"?: [] }`
- **Response (`201 Created`)**: `AnomalyRecordDto` with initial `handling_status: 0`.

#### Update Anomaly / Confirm Resolution
- **Method & Path**: `PATCH /api/v1/factories/:factoryId/sensors/:sensorId/anomalies/:anomalyId`
- **Route Key**: `API_ROUTES.factories.sensorAnomalyDetail(factoryId, sensorId, anomalyId)`
- **Authorization**: Assigned Employee or Factory Owner of `:factoryId` (`403` otherwise).
- **Request Body**: Partial `{ "handling_status"?: 0 | 1, "log_ids"?, "handler_employee_ids"?, "updated_by"? }`. A value of `0` means unhandled; `1` means handled. When `handling_status` changes, clients send the authenticated user's ID in `updated_by` for audit attribution. The server must verify it against the authenticated principal and persist it with the update.
- **Response (`200 OK`)**: Updated `AnomalyRecordDto`, including `updated_by` when available.

---

### 3.13 Employee Mutations (Factory Owner Only — `403 Forbidden` for Employees / Non-Owners)

#### Create Employee Record
- **Method & Path**: `POST /api/v1/factories/:factoryId/employees`
- **Route Key**: `API_ROUTES.factories.employees(factoryId)`
- **Authorization**: Factory Owner of `:factoryId` only (`403` otherwise).
- **Request Body**: `{ "employee_id"?: "E-105", "name", "job_title", "telephone", "is_company_employee": true }`
- **Response (`201 Created`)**: `EmployeeRecordDto`.

#### Update Employee Record
- **Method & Path**: `PATCH /api/v1/factories/:factoryId/employees/:employeeId`
- **Route Key**: `API_ROUTES.factories.employeeDetail(factoryId, employeeId)`
- **Authorization**: Factory Owner of `:factoryId` only (`403` otherwise).
- **Request Body**: `{ "name", "job_title", "telephone", "is_company_employee": false }`
- **Response (`200 OK`)**: Updated `EmployeeRecordDto`.

#### Delete Employee Record
- **Method & Path**: `DELETE /api/v1/factories/:factoryId/employees/:employeeId`
- **Route Key**: `API_ROUTES.factories.employeeDetail(factoryId, employeeId)`
- **Authorization**: Factory Owner of `:factoryId` only (`403` otherwise).
- **Response (`204 No Content`)**. Removes employee from the factory and revokes factory access if linked to an Employee account.

---

## 4. Switching Front End from Mock API to Live Back End

1. Copy `.env.example` to `.env.local`:
   ```env
   VITE_API_MODE=live
   VITE_API_BASE_URL=http://127.0.0.1:8000
   ```
2. If the back end uses different endpoint paths, update only `API_ROUTE_TEMPLATES` in `src/api/apiRoutes.ts`.
3. Restart the Vite dev server (`npm run dev`) or rebuild (`npm run build`). No page components need to be modified.
