## Purpose

Control access to internal factory data (sensors, sensor logs, and employee contacts) through an account system with Factory Owner and Employee roles, while keeping basic carbon trading records viewable without signing in.

## ADDED Requirements

### Requirement: Account registration with Factory Owner and Employee roles

The system MUST provide a Create Account page where a user can register an account with a unique username, display name, password, and role chosen between **Factory Owner** (`owner`) and **Employee** (`employee`). When registering as a Factory Owner, the user MUST select a factory they own. When registering as an Employee, the user MUST provide their job title and telephone number so they can be added to a factory's employee roster.

#### Scenario: Register a Factory Owner account

- **WHEN** A user opens the Create Account page, enters a unique username, display name, password, selects the Factory Owner role, chooses factory `F-101`, and submits the form.
- **THEN** The account is created with role `owner` linked to `F-101`, the user is signed in, and the header displays the user's name and Factory Owner role.

#### Scenario: Register an Employee account

- **WHEN** A user opens the Create Account page, enters a unique username, display name, password, selects the Employee role, enters a job title and telephone number, and submits the form.
- **THEN** The account is created with role `employee`, the user is signed in, and the employee becomes available for a Factory Owner to add to a factory.

#### Scenario: Reject duplicate username

- **WHEN** A user attempts to create an account using a username that already exists.
- **THEN** Registration fails with a clear error message and does not overwrite the existing account.

### Requirement: Account sign-in and sign-out

The system MUST provide a Sign In page where a registered user can authenticate with username and password. The header MUST reflect the current authentication state and allow signed-in users to sign out.

#### Scenario: Sign in with valid credentials

- **WHEN** A registered user submits valid credentials on the Sign In page.
- **THEN** The user becomes authenticated, the header shows their display name, role, and a Sign Out action, and the app navigates to the requested return page (or the Factory list if none was specified).

#### Scenario: Reject invalid credentials

- **WHEN** A user submits an unknown username or incorrect password on the Sign In page.
- **THEN** The Sign In page displays an authentication error message and keeps the user unauthenticated.

#### Scenario: Sign out from a protected page

- **WHEN** A signed-in user clicks Sign Out while viewing a factory's Sensors or Employees page.
- **THEN** The session is cleared immediately and the protected sensor or employee records are no longer displayed; the sign-in gate is shown instead.

### Requirement: Access control for sensors and employees versus basic carbon trading records

Unauthenticated visitors MUST be able to view the Factory list, basic carbon Sale records (including exchange filtering), and Exchange details. Unauthenticated visitors MUST NOT be able to view Sensor list, Sensor details, Sensor log, or Employee list data.

#### Scenario: Unauthenticated visitor views basic carbon trading records

- **WHEN** A visitor is not signed in and opens the Factory list, selects a factory, filters sale records by exchange, and opens Exchange details.
- **THEN** All three pages render their data normally without requiring sign-in.

#### Scenario: Unauthenticated visitor attempts to view sensors or employees

- **WHEN** A visitor is not signed in and clicks the Sensors or Employees tab, or navigates directly to `#/factories/F-101/sensors`, `#/factories/F-101/sensors/S-101`, `#/factories/F-101/sensors/S-101/log`, or `#/factories/F-101/employees`.
- **THEN** No sensor or employee records are rendered; instead, the page displays a sign-in required message with links to Sign In (preserving the target page), Create Account, and return to Sale records.

#### Scenario: Signed-in user views sensors and employees

- **WHEN** A user signed in as either a Factory Owner or an Employee opens the Sensors tab, Sensor details, Sensor log, or Employees tab for a factory.
- **THEN** The protected pages render their records normally.

### Requirement: Factory Owner adds employees to their own factory

A signed-in Factory Owner MUST be able to add registered Employee accounts to factories they own from that factory's Employees page. Employees and owners of other factories MUST NOT be able to add employees to a factory they do not own.

#### Scenario: Factory Owner adds a registered employee to their own factory

- **WHEN** A Factory Owner who owns factory `F-101` opens the Employees tab for `F-101`, selects an eligible registered Employee account, and submits the Add Employee action.
- **THEN** That employee is added to `F-101` and immediately appears in `F-101`'s employee table with their name, job title, and telephone number.

#### Scenario: Non-owner cannot add employees to another factory

- **WHEN** A signed-in Employee, or a Factory Owner who owns only `F-102`, opens the Employees tab for `F-101`.
- **THEN** They can view `F-101`'s employee list, but the Add Employee control is not available and unauthorized add attempts are rejected by the auth/membership service.

### Requirement: Swappable asynchronous authentication interface

All authentication and factory-employee assignment operations MUST go through an asynchronous `AuthService` interface with a default sample implementation so that acceptance checks work without a back-end service and a future HTTP API can replace the implementation without changing pages.

#### Scenario: Run full auth and permission flows without a back-end

- **WHEN** The application runs with the default sample `AuthService` (pre-seeded with sample Factory Owner and Employee accounts).
- **THEN** Account creation, sign-in, sign-out, protected route gating, and owner-to-factory employee assignment all work end-to-end without network calls.
