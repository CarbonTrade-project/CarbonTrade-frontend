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

  it('allows unauthenticated visitors to view public factory data but gates internal tabs', async () => {
    const user = userEvent.setup();
    const { queryService, authService } = setupIsolatedServices();
    render(<App queryService={queryService} authService={authService} />);

    // Guests see factory and sale records, while internal tabs stay hidden.
    await user.click(await screen.findByRole('link', { name: '北港工廠' }));
    expect(await screen.findByTestId('sale-row-TR-1003')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '交易紀錄' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /感測器/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /員工/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: '日誌' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: '異常' })).not.toBeInTheDocument();

    // Guest can open exchange details.
    const exchangeLinks = screen.getAllByRole('link', {
      name: '歐洲碳交易所',
    });
    await user.click(exchangeLinks[0]);
    expect(await screen.findByText('德國')).toBeInTheDocument();

    // Direct navigation to sensors is blocked by AuthGate without exposing sensor data.
    await act(async () => {
      window.location.hash = '#/factories/F-101/sensors';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });

    expect(
      await screen.findByRole('heading', {
        name: /登入後才能查看感測器紀錄/,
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
        name: /登入後才能查看員工紀錄/,
      }),
    ).toBeInTheDocument();
    expect(screen.queryByText('林美華')).not.toBeInTheDocument();
  });

  it('redirects back to the requested protected page after login and hides data immediately on sign out', async () => {
    const user = userEvent.setup();
    const { queryService, authService } = setupIsolatedServices();
    window.location.hash = '#/factories/F-101/sensors';

    render(<App queryService={queryService} authService={authService} />);

    // Click Sign in from the AuthGate.
    const gate = await screen.findByRole('region', { name: '需要登入' });
    await user.click(within(gate).getByRole('link', { name: '登入' }));

    // Invalid password shows an error.
    await user.type(await screen.findByLabelText('帳號'), 'emp1');
    await user.type(screen.getByLabelText('密碼'), 'wrongpass');
    await user.click(screen.getByRole('button', { name: '登入' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      '帳號或密碼錯誤。',
    );

    // Valid login returns to the requested Sensors page.
    await user.clear(screen.getByLabelText('密碼'));
    await user.type(screen.getByLabelText('密碼'), 'demo123');
    await user.click(screen.getByRole('button', { name: '登入' }));

    expect(await screen.findByTestId('sensor-row-S-101')).toBeInTheDocument();
    expect(screen.getByTestId('auth-user-bar')).toHaveTextContent('高明哲');
    expect(screen.getByTestId('auth-user-bar')).toHaveTextContent('員工');
    expect(screen.queryByRole('link', { name: '日誌' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: '異常' })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: '異常' }));
    expect(await screen.findByRole('heading', { name: '工廠異常' })).toBeInTheDocument();

    // Sign out immediately hides sensor data and redirects to factory list; direct URL restores AuthGate.
    await user.click(screen.getByRole('button', { name: '登出' }));
    expect(await screen.findByRole('heading', { name: '工廠列表' })).toBeInTheDocument();
    expect(screen.queryByTestId('sensor-row-S-101')).not.toBeInTheDocument();

    await act(async () => {
      window.location.hash = '#/factories/F-101/sensors';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(
      await screen.findByRole('heading', {
        name: /登入後才能查看感測器紀錄/,
      }),
    ).toBeInTheDocument();
    expect(screen.queryByTestId('sensor-row-S-101')).not.toBeInTheDocument();
  });

  it('registers Employee and Factory Owner accounts, rejects duplicates, and lets the owner add the new employee to their own factory', async () => {
    const user = userEvent.setup();
    const { queryService, authService } = setupIsolatedServices();

    render(<App queryService={queryService} authService={authService} />);

    // 1. Create a new Employee account.
    await user.click(screen.getByRole('link', { name: '建立帳戶' }));
    await user.click(await screen.findByRole('radio', { name: /^員工/ }));
    await user.type(screen.getByLabelText('帳號'), 'newemp');
    await user.type(screen.getByLabelText('顯示名稱'), 'Liu Po-Yu');
    await user.type(screen.getByLabelText('密碼'), 'secret123');
    await user.type(screen.getByLabelText('職稱'), 'Grid Analyst');
    await user.type(screen.getByLabelText('電話'), '02-2718-9900');
    await user.click(screen.getByRole('button', { name: '建立帳戶' }));

    expect(await screen.findByTestId('auth-user-bar')).toHaveTextContent('Liu Po-Yu');
    expect(screen.getByTestId('auth-user-bar')).toHaveTextContent('員工');

    // Unassigned employee cannot see Sensors or Employees tabs for F-101.
    await user.click(await screen.findByRole('link', { name: '北港工廠' }));
    expect(await screen.findByTestId('sale-row-TR-1003')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /感測器/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /員工/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: '日誌' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: '異常' })).not.toBeInTheDocument();

    // Direct URL access to F-101 employees is blocked with Access restricted.
    await act(async () => {
      window.location.hash = '#/factories/F-101/employees';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(
      await screen.findByRole('heading', {
        name: /無權查看員工紀錄/,
      }),
    ).toBeInTheDocument();
    expect(screen.queryByText('林美華')).not.toBeInTheDocument();

    // 2. Sign out and try duplicate username registration -> rejected.
    await user.click(screen.getByRole('button', { name: '登出' }));
    const accountNav = screen.getByRole('navigation', {
      name: '帳戶導覽',
    });
    await user.click(within(accountNav).getByRole('link', { name: '建立帳戶' }));
    await user.type(await screen.findByLabelText('帳號'), 'newemp');
    await user.type(screen.getByLabelText('顯示名稱'), 'Duplicate');
    await user.type(screen.getByLabelText('密碼'), 'secret123');
    await user.click(screen.getByRole('button', { name: '建立帳戶' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      '帳號「newemp」已有人使用。',
    );

    // 3. Register a new Factory Owner for F-101.
    await user.clear(screen.getByLabelText('帳號'));
    await user.type(screen.getByLabelText('帳號'), 'newowner');
    await user.clear(screen.getByLabelText('顯示名稱'));
    await user.type(screen.getByLabelText('顯示名稱'), 'Chou Ming-Hui');
    await user.type(screen.getByLabelText('所屬工廠'), 'F-101');
    await user.click(await screen.findByRole('button', { name: /北港工廠（F-101）/ }));
    await user.click(screen.getByRole('button', { name: '建立帳戶' }));

    expect(await screen.findByTestId('auth-user-bar')).toHaveTextContent(
      'Chou Ming-Hui',
    );
    expect(screen.getByTestId('auth-user-bar')).toHaveTextContent('廠區負責人');

    // 4. Owner opens F-101 Employees and adds the newly registered employee Liu Po-Yu.
    await user.click(await screen.findByRole('link', { name: '北港工廠' }));
    expect(screen.getByRole('link', { name: '異常' })).toBeInTheDocument();
    await user.click(await screen.findByRole('link', { name: '員工' }));

    const managePanel = await screen.findByRole('region', {
      name: '搜尋並加入既有員工',
    });
    await user.type(
      within(managePanel).getByLabelText('依員工編號、姓名或帳號搜尋'),
      'newemp',
    );
    await user.click(within(managePanel).getByRole('button', { name: '搜尋員工' }));
    await user.click(await within(managePanel).findByRole('button', { name: '加入工廠' }));

    // Liu Po-Yu immediately appears in F-101's employee table.
    expect(await screen.findByText('Liu Po-Yu')).toBeInTheDocument();
    expect(screen.getByText('Grid Analyst')).toBeInTheDocument();
    expect(screen.getByText('02-2718-9900')).toBeInTheDocument();

    // 5. Same owner (owns only F-101) switches to F-102 -> restricted tabs are hidden and direct URL is blocked.
    await user.click(screen.getByRole('link', { name: /返回工廠列表/ }));
    await user.click(await screen.findByRole('link', { name: '台中組裝廠' }));
    expect(await screen.findByTestId('sale-row-TR-2001')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /感測器/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /員工/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: '日誌' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: '異常' })).not.toBeInTheDocument();

    await act(async () => {
      window.location.hash = '#/factories/F-102/employees';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(
      await screen.findByRole('heading', {
        name: /無權查看員工紀錄/,
      }),
    ).toBeInTheDocument();
    expect(screen.queryByText('王志豪')).not.toBeInTheDocument();

    // 6. Now that newemp was assigned to F-101, signing back in as newemp grants access to F-101 (but not F-102).
    await user.click(screen.getByRole('button', { name: '登出' }));
    const navBar = screen.getByRole('navigation', {
      name: '帳戶導覽',
    });
    await user.click(within(navBar).getByRole('link', { name: '登入' }));
    await user.type(await screen.findByLabelText('帳號'), 'newemp');
    await user.type(screen.getByLabelText('密碼'), 'secret123');
    await user.click(screen.getByRole('button', { name: '登入' }));

    await user.click(await screen.findByRole('link', { name: '北港工廠' }));
    await user.click(await screen.findByRole('link', { name: '員工' }));
    const employeesTable = await screen.findByRole('table', {
      name: '員工列表',
    });
    expect(within(employeesTable).getByText('Liu Po-Yu')).toBeInTheDocument();
    expect(
      screen.queryByRole('region', { name: '搜尋並加入既有員工' }),
    ).not.toBeInTheDocument();
  });
});
