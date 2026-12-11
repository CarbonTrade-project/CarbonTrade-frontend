## 1. Auth model, sample service, and context

- [ ] 1.1 Define `authTypes.ts` and the asynchronous `AuthService` interface in `src/model/authInterface.ts` supporting `owner` and `employee` roles, login, registration, logout, and owner-scoped employee assignment.
- [ ] 1.2 Implement `sampleAuthService.ts` with pre-seeded sample owner/employee accounts, session persistence, validation (duplicate username, invalid credentials, ownership checks), and shared employee membership synchronization with `sampleDataSource.ts`.
- [ ] 1.3 Create `AuthContext.tsx` / `authContextDef.ts` providing current user state, loading state, and auth actions to the application.

## 2. Routing, access gate, and header controls

- [ ] 2.1 Extend `src/controller/navigation.ts` and `useFactoryNavigation.ts` with `#/login` and `#/register` routes including `returnTo` hash redirection.
- [ ] 2.2 Update `AppShell.tsx` to display Sign In / Create Account links when signed out, and the signed-in user's name, role (`Factory Owner` / `Employee`), and Sign Out button when signed in.
- [ ] 2.3 Create `AuthGate.tsx` and guard `sensor-list`, `sensor-details`, `sensor-log`, and `employee-list` in `App.tsx` so unauthenticated users can only view Factory list, Sale records, and Exchange details.

## 3. Account pages and owner employee assignment

- [ ] 3.1 Build `src/pages/register/` (`RegisterPage.tsx`, `useRegisterController.ts`) supporting Factory Owner (with factory selection) and Employee (with job title and telephone) registration and validation.
- [ ] 3.2 Build `src/pages/login/` (`LoginPage.tsx`, `useLoginController.ts`) supporting credential sign-in, error messages, sample account hints, and post-login redirect to `returnTo`.
- [ ] 3.3 Add `AddEmployeeForm.tsx` to `src/pages/employee-list/` and update `useEmployeeListController.ts` so a Factory Owner viewing their own factory can add registered Employee accounts and see them appear immediately in the employee table.

## 4. Tests, styling, and verification

- [ ] 4.1 Add International Style form, auth gate, and header auth styles to `src/index.css`.
- [ ] 4.2 Add automated tests covering guest access to sale records, blocking of sensors/employees when signed out, registration of both roles, login/logout with return redirect, and Factory Owner adding employees only to their own factory.
- [ ] 4.3 Run `npm test`, `npm run lint`, and `npm run build`, and verify login, registration, access gating, and owner employee assignment in a browser.
