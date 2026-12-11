## Why

Carbon trading records can be reviewed publicly as basic overview data, but employee contact details and factory sensor records are internal operational data that require access control. Adding a front-end account system with Factory Owner and Employee roles enables role-based factory membership management and restricts sensitive tabs to authenticated users before back-end authentication APIs are integrated.

## What Changes

- Add a **Create Account** page (`#/register`) supporting two account roles: **Factory Owner** (`owner`) and **Employee** (`employee`).
- Add a **Sign In** page (`#/login`) and session controls in the top header (sign-in/register links when signed out; user name, role, and sign-out action when signed in).
- Enforce read access control on protected views:
  - **Unauthenticated visitors** can view only the factory list, basic carbon sale records, and exchange details.
  - **Sensors**, **sensor details**, **sensor logs**, and **employee lists** require signing in; direct navigation or tab clicks while signed out display a sign-in gate without exposing protected records.
- Allow a signed-in **Factory Owner** to add registered **Employee** accounts into factories they own from the factory's Employees page, immediately updating that factory's employee list.
- Define an asynchronous `AuthService` interface backed by a sample in-memory/browser-storage implementation so a future back-end auth API can replace it without changing pages.

Real password hashing, JWT/OAuth back-end integration, email verification, and database persistence are outside the scope of this front-end version.

## Capabilities

### New Capabilities

- `account-access`: Covers account registration (Factory Owner and Employee roles), sign-in/sign-out session state, route/tab access control for sensors and employees, and owner-managed assignment of employees to their own factories.

### Modified Capabilities

None.

## Impact

- Extends [navigation.ts](file:///C:/Users/IAN10/source/code/carbon/carbon-frontend/src/controller/navigation.ts), [App.tsx](file:///C:/Users/IAN10/source/code/carbon/carbon-frontend/src/App.tsx), [AppShell.tsx](file:///C:/Users/IAN10/source/code/carbon/carbon-frontend/src/components/AppShell.tsx), and [FactoryHeaderTabs.tsx](file:///C:/Users/IAN10/source/code/carbon/carbon-frontend/src/components/FactoryHeaderTabs.tsx).
- Adds new page folders under `src/pages/login/` and `src/pages/register/`, an access gate component, and an owner-only add-employee component under `src/pages/employee-list/`.
- Adds `src/model/authTypes.ts`, `src/model/authInterface.ts`, `src/model/sampleAuthService.ts`, and auth context/provider so all pages remain decoupled from the underlying storage or future API.
