import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { createConfiguredFactoryQueryService } from './dev-api/createDevQueryService';
import { App } from './App';
import { createEmployeeMembershipStore } from './model/membershipStore';
import { createSampleAuthService } from './dev-api/sampleAuthService';

function setupIsolatedServices() {
  const membershipStore = createEmployeeMembershipStore();
  const queryService = createConfiguredFactoryQueryService({
    mode: 'mock',
    membershipStore,
  });
  const authService = createSampleAuthService({
    membershipStore,
    persistSession: false,
  });
  return { membershipStore, queryService, authService };
}

describe('Account System & Access Control', () => {
  beforeEach(() => {
    window.location.hash = '#/';
  });

  it('allows unauthenticated visitors to view factory list, sale records, and exchange details, but gates sensors and employees', async () => {
    const user = userEvent.setup();
    const { queryService, authService } = setupIsolatedServices();
    render(<App queryService={queryService} authService={authService} />);

    // Guest sees factory list and sale records, but restricted tabs are hidden.
    await user.click(await screen.findByRole('link', { name: 'North Harbor Plant' }));
    expect(await screen.findByTestId('sale-row-TR-1003')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Sale records' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Sensors/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Employees/i })).not.toBeInTheDocument();

    // Guest can open exchange details.
    const exchangeLinks = screen.getAllByRole('link', {
      name: 'European Carbon Exchange',
    });
    await user.click(exchangeLinks[0]);
    expect(await screen.findByText('Germany')).toBeInTheDocument();

    // Direct navigation to sensors is blocked by AuthGate without exposing sensor data.
    await act(async () => {
      window.location.hash = '#/factories/F-101/sensors';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });

    expect(
      await screen.findByRole('heading', {
        name: /Sign in required to view sensor records/i,
      }),
    ).toBeInTheDocument();
    expect(screen.queryByTestId('sensor-row-S-101')).not.toBeInTheDocument();

    // Direct navigation to employees is blocked by AuthGate without exposing employee data.
    await act(async () => {
      window.location.hash = '#/factories/F-101/employees';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });

    expect(
      await screen.findByRole('heading', {
        name: /Sign in required to view employee records/i,
      }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Lin Mei-Hua')).not.toBeInTheDocument();
  });

  it('redirects back to the requested protected page after login and hides data immediately on sign out', async () => {
    const user = userEvent.setup();
    const { queryService, authService } = setupIsolatedServices();
    window.location.hash = '#/factories/F-101/sensors';

    render(<App queryService={queryService} authService={authService} />);

    // Click Sign in from the AuthGate.
    const gate = await screen.findByRole('region', { name: 'Sign in required' });
    await user.click(within(gate).getByRole('link', { name: 'Sign in' }));

    // Invalid password shows an error.
    await user.type(await screen.findByLabelText('Username'), 'emp1');
    await user.type(screen.getByLabelText('Password'), 'wrongpass');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Invalid username or password.',
    );

    // Valid login returns to the requested Sensors page.
    await user.clear(screen.getByLabelText('Password'));
    await user.type(screen.getByLabelText('Password'), 'demo123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByTestId('sensor-row-S-101')).toBeInTheDocument();
    expect(screen.getByTestId('auth-user-bar')).toHaveTextContent('Kao Ming-Che');
    expect(screen.getByTestId('auth-user-bar')).toHaveTextContent('Employee');

    // Sign out immediately hides sensor data and restores the AuthGate.
    await user.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(
      await screen.findByRole('heading', {
        name: /Sign in required to view sensor records/i,
      }),
    ).toBeInTheDocument();
    expect(screen.queryByTestId('sensor-row-S-101')).not.toBeInTheDocument();
  });

  it('registers Employee and Factory Owner accounts, rejects duplicates, and lets the owner add the new employee to their own factory', async () => {
    const user = userEvent.setup();
    const { queryService, authService } = setupIsolatedServices();

    render(<App queryService={queryService} authService={authService} />);

    // 1. Create a new Employee account.
    await user.click(screen.getByRole('link', { name: 'Create account' }));
    await user.click(await screen.findByRole('radio', { name: /^Employee/i }));
    await user.type(screen.getByLabelText('Username'), 'newemp');
    await user.type(screen.getByLabelText('Display name'), 'Liu Po-Yu');
    await user.type(screen.getByLabelText('Password'), 'secret123');
    await user.type(screen.getByLabelText('Job title'), 'Grid Analyst');
    await user.type(screen.getByLabelText('Telephone'), '02-2718-9900');
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByTestId('auth-user-bar')).toHaveTextContent('Liu Po-Yu');
    expect(screen.getByTestId('auth-user-bar')).toHaveTextContent('Employee');

    // Unassigned employee cannot see Sensors or Employees tabs for F-101.
    await user.click(await screen.findByRole('link', { name: 'North Harbor Plant' }));
    expect(await screen.findByTestId('sale-row-TR-1003')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Sensors/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Employees/i })).not.toBeInTheDocument();

    // Direct URL access to F-101 employees is blocked with Access restricted.
    await act(async () => {
      window.location.hash = '#/factories/F-101/employees';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(
      await screen.findByRole('heading', {
        name: /Access restricted for employee records/i,
      }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Lin Mei-Hua')).not.toBeInTheDocument();

    // 2. Sign out and try duplicate username registration -> rejected.
    await user.click(screen.getByRole('button', { name: 'Sign out' }));
    const accountNav = screen.getByRole('navigation', {
      name: 'Account navigation',
    });
    await user.click(within(accountNav).getByRole('link', { name: 'Create account' }));
    await user.type(await screen.findByLabelText('Username'), 'newemp');
    await user.type(screen.getByLabelText('Display name'), 'Duplicate');
    await user.type(screen.getByLabelText('Password'), 'secret123');
    await user.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Username "newemp" is already taken.',
    );

    // 3. Register a new Factory Owner for F-101.
    await user.clear(screen.getByLabelText('Username'));
    await user.type(screen.getByLabelText('Username'), 'newowner');
    await user.clear(screen.getByLabelText('Display name'));
    await user.type(screen.getByLabelText('Display name'), 'Chou Ming-Hui');
    await user.selectOptions(screen.getByLabelText('Owned factory'), 'F-101');
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByTestId('auth-user-bar')).toHaveTextContent(
      'Chou Ming-Hui',
    );
    expect(screen.getByTestId('auth-user-bar')).toHaveTextContent('Factory Owner');

    // 4. Owner opens F-101 Employees and adds the newly registered employee Liu Po-Yu.
    await user.click(await screen.findByRole('link', { name: 'North Harbor Plant' }));
    await user.click(await screen.findByRole('link', { name: 'Employees' }));

    const managePanel = await screen.findByRole('region', {
      name: 'Add employee to factory',
    });
    const employeeSelect = within(managePanel).getByLabelText('Registered employee');
    const option = within(employeeSelect).getByRole('option', {
      name: /Liu Po-Yu \(newemp\)/i,
    });
    await user.selectOptions(employeeSelect, (option as HTMLOptionElement).value);
    await user.click(within(managePanel).getByRole('button', { name: 'Add employee' }));

    // Liu Po-Yu immediately appears in F-101's employee table.
    expect(await screen.findByText('Liu Po-Yu')).toBeInTheDocument();
    expect(screen.getByText('Grid Analyst')).toBeInTheDocument();
    expect(screen.getByText('02-2718-9900')).toBeInTheDocument();

    // 5. Same owner (owns only F-101) switches to F-102 -> restricted tabs are hidden and direct URL is blocked.
    await user.click(screen.getByRole('link', { name: /Back to factory list/i }));
    await user.click(await screen.findByRole('link', { name: 'Taichung Assembly Plant' }));
    expect(await screen.findByTestId('sale-row-TR-2001')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Sensors/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Employees/i })).not.toBeInTheDocument();

    await act(async () => {
      window.location.hash = '#/factories/F-102/employees';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(
      await screen.findByRole('heading', {
        name: /Access restricted for employee records/i,
      }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Wang Chih-Hao')).not.toBeInTheDocument();

    // 6. Now that newemp was assigned to F-101, signing back in as newemp grants access to F-101 (but not F-102).
    await user.click(screen.getByRole('button', { name: 'Sign out' }));
    const navBar = screen.getByRole('navigation', {
      name: 'Account navigation',
    });
    await user.click(within(navBar).getByRole('link', { name: 'Sign in' }));
    await user.type(await screen.findByLabelText('Username'), 'newemp');
    await user.type(screen.getByLabelText('Password'), 'secret123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    await user.click(await screen.findByRole('link', { name: 'North Harbor Plant' }));
    await user.click(await screen.findByRole('link', { name: 'Employees' }));
    const employeesTable = await screen.findByRole('table', {
      name: 'Employees',
    });
    expect(within(employeesTable).getByText('Liu Po-Yu')).toBeInTheDocument();
    expect(
      screen.queryByRole('region', { name: 'Add employee to factory' }),
    ).not.toBeInTheDocument();
  });
});
