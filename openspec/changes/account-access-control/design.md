## Context

```mermaid
flowchart LR
  A["AuthService (sample / future API)"] -->|"User session & role"| B["AppShell & AuthGate"]
  B -->|"Public: Factory list, Sale records, Exchange details"| C["Unauthenticated visitor"]
  B -->|"Authenticated: + Sensors, Sensor details, Sensor log, Employees"| D["Employee"]
  B -->|"Authenticated + Owner of factoryId: + Add employee to factory"| E["Factory Owner"]
```

The existing `carbon-frontend` application implements seven read-only pages (`factory-list`, `sale-records`, `exchange-details`, `sensor-list`, `sensor-details`, `sensor-log`, `employee-list`) using React, TypeScript, Vite, MVC separation, and minimalist International Style styling. Currently all pages are accessible without authentication.

## Goals / Non-Goals

**Goals:**
- Introduce an asynchronous `AuthService` model layer with pre-seeded sample accounts (Factory Owner and Employee) and in-memory/browser-storage persistence.
- Add dedicated **Sign In** (`#/login`) and **Create Account** (`#/register`) pages following the existing International Style aesthetic and per-page folder convention.
- Restrict Sensors, Sensor details, Sensor log, and Employees pages to authenticated users while keeping Factory list, Sale records, and Exchange details publicly accessible.
- Enable Factory Owners to add registered Employee accounts to factories they own, with immediate reflection in the Employees list.

**Non-Goals:**
- Back-end HTTP authentication endpoints, JWT refresh tokens, OAuth, password hashing, or database migrations.
- Removing employees, editing factory carbon balances, or creating/modifying carbon sale records.

## Decisions

### 1. Model Layer: `AuthService` & Shared Sample Store

Define `AuthService` in `src/model/authInterface.ts` and types in `src/model/authTypes.ts`:
- `UserRole = 'owner' | 'employee'`
- `AuthUser`: `{ id, username, displayName, role, ownedFactoryIds: readonly string[], jobTitle?: string, telephone?: string }`
- Methods:
  - `getCurrentUser(): Promise<AuthUser | null>`
  - `login(input: LoginInput): Promise<AuthUser>`
  - `register(input: RegisterInput): Promise<AuthUser>`
  - `logout(): Promise<void>`
  - `listAvailableEmployeesForFactory(factoryId: string): Promise<readonly AuthUser[]>`
  - `addEmployeeToFactory(factoryId: string, employeeUserId: string): Promise<EmployeeRecord>`

To keep `FactoryQueryService.getEmployeesByFactory(factoryId)` synchronized when an owner adds an employee in sample mode, the sample data source will accept an optional dynamic employee lookup or shared mutable membership registry (e.g., `SampleMembershipStore`) so newly added employees immediately appear when `EmployeeListPage` reloads its query without breaking the read-only `FactoryQueryService` contract for pages.

Pre-seeded sample accounts for immediate acceptance testing (documented on the Sign In page as sample credentials):
- Factory Owner for `F-101` (North Harbor Plant): `owner1` / `demo123`
- Factory Owner for `F-102` (Taichung Assembly Plant): `owner2` / `demo123`
- Unassigned Employee: `emp1` / `demo123` (can be added by `owner1` or `owner2` to their factory)

### 2. Routing & Access Gate

Extend `AppRoute` in `src/controller/navigation.ts`:
- `{ page: 'login'; returnTo?: string }` -> `#/login` (optional `?returnTo=...` inside hash)
- `{ page: 'register'; returnTo?: string }` -> `#/register`

Introduce a shared `<AuthGate>` component in `src/components/AuthGate.tsx`:
- Wraps the four protected pages (`sensor-list`, `sensor-details`, `sensor-log`, `employee-list`).
- While auth session is initializing, shows `LoadingMessage`.
- When `currentUser === null`, renders a clear International Style access-restricted panel (without executing protected sensor/employee queries), with links to Sign In (preserving `returnTo`), Create Account, and Back to sale records for the selected factory.
- In `FactoryHeaderTabs`, keep the `Sensors` and `Employees` tabs visible with a subtle text indicator when signed out (e.g., `Sensors (Sign in)` / `Employees (Sign in)`) so visitors understand those sections exist but require sign-in.

### 3. Owner-Only Employee Assignment

On `EmployeeListPage`:
- Check `currentUser.role === 'owner' && currentUser.ownedFactoryIds.includes(factory.id)`.
- When true, render `src/pages/employee-list/AddEmployeeForm.tsx` above the employee table, allowing the owner to select an eligible registered Employee account not yet in that factory and submit.
- On submit, `useEmployeeListController` calls `authService.addEmployeeToFactory(factory.id, selectedEmployeeId)` and triggers a re-query of `getEmployeesByFactory(factory.id)` so the new employee appears immediately.
- `sampleAuthService.addEmployeeToFactory` also enforces authorization (throws an error if the current user is not signed in as an owner of `factoryId`, or if the target user is not a registered employee or is already assigned).

### 4. Page Folder Structure

- `src/pages/login/`: `LoginPage.tsx`, `useLoginController.ts`
- `src/pages/register/`: `RegisterPage.tsx`, `useRegisterController.ts`
- `src/pages/employee-list/`: add `AddEmployeeForm.tsx` alongside existing `EmployeeListPage.tsx`, `EmployeeTable.tsx`, `useEmployeeListController.ts`

## Risks / Trade-offs

- **Client-side sample auth**: Passwords are checked in-memory in `sampleAuthService` for front-end acceptance only. Keeping all auth calls behind `AuthService` ensures a real back-end API can replace it cleanly later.
- **Preventing data leaks before auth check**: Protected page controllers must not display stale sensor/employee data on sign-out. Wrapping protected routes in `<AuthGate>` unmounts the protected page component immediately when `currentUser` becomes `null`.
