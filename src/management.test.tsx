import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { createConfiguredFactoryQueryService } from './dev-api/createDevQueryService';
import { App } from './App';
import { createEmployeeMembershipStore } from './model/membershipStore';
import { createSampleAuthService } from './dev-api/sampleAuthService';

function setupServices() {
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

async function signInAs(
  user: ReturnType<typeof userEvent.setup>,
  username: string,
) {
  const accountNav = screen.getByRole('navigation', {
    name: '帳戶導覽',
  });
  await user.click(within(accountNav).getByRole('link', { name: '登入' }));
  await user.type(await screen.findByLabelText('帳號'), username);
  await user.type(screen.getByLabelText('密碼'), 'demo123');
  await user.click(screen.getByRole('button', { name: '登入' }));
  await screen.findByTestId('auth-user-bar');
}

describe('Factory Data Management UI', () => {
  beforeEach(() => {
    window.location.hash = '#/';
  });

  it('lets an assigned Employee view sensor logs and resolve anomalies, while hiding sensor & employee CRUD controls', async () => {
    const user = userEvent.setup();
    const { queryService, authService } = setupServices();

    render(<App queryService={queryService} authService={authService} />);
    await signInAs(user, 'emp1');

    // Open F-101 -> Sensors: Employee does NOT see Add Sensor form
    await user.click(
      await screen.findByRole('link', { name: '北港工廠' }),
    );
    await user.click(await screen.findByRole('link', { name: '感測器' }));
    expect(await screen.findByTestId('sensor-row-S-101')).toBeInTheDocument();
    expect(
      screen.queryByRole('form', { name: '新增感測器' }),
    ).not.toBeInTheDocument();

    // Open S-101 details: Employee does NOT see Edit or Delete sensor controls
    await user.click(screen.getByRole('link', { name: 'S-101' }));
    expect(
      await screen.findByRole('heading', { name: 'S-101' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: '編輯感測器' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: '刪除感測器' }),
    ).not.toBeInTheDocument();

    // View logs; anomaly records are listed on the factory Anomalies tab.
    await user.click(screen.getByRole('link', { name: /查看感測器日誌/ }));
    const logRow = await screen.findByTestId('sensor-log-row-LOG-101-1');
    expect(within(logRow).getByRole('button', { name: '查看日誌內容' })).toBeInTheDocument();
    expect(screen.queryByRole('table', { name: '工廠異常紀錄' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /返回感測器 S-101 資訊/ }));
    await user.click(await screen.findByRole('link', { name: /返回北港工廠的感測器列表/ }));
    await user.click(await screen.findByRole('link', { name: '異常' }));

    // All factory anomalies share one table; update status and follow its log relation.
    const anomalyRow = screen.getByTestId('anomaly-row-ANM-101');
    expect(within(anomalyRow).getByText('二氧化碳排氣濃度尖峰')).toBeInTheDocument();
    expect(within(anomalyRow).getByText('S-101')).toBeInTheDocument();
    const statusSelect = within(anomalyRow).getByLabelText('異常 ANM-101 的處理情況');
    expect(statusSelect).toHaveValue('0');

    await user.selectOptions(statusSelect, '1');
    expect(screen.getByRole('dialog', { name: '確認更新處理情況' })).toHaveTextContent('ANM-101');
    await user.click(screen.getByRole('button', { name: '確認' }));
    const updatedAnomalyRow = await screen.findByTestId('anomaly-row-ANM-101');
    expect(
      within(updatedAnomalyRow).getByLabelText('異常 ANM-101 的處理情況'),
    ).toHaveValue('1');
    expect(within(updatedAnomalyRow).getByText('USR-EMP-1')).toBeInTheDocument();

    const relatedLogLink = within(screen.getByTestId('anomaly-row-ANM-103')).getByRole('link', {
      name: 'LOG-101-1',
    });
    expect(relatedLogLink).toHaveAttribute(
      'href',
      '#/factories/F-101/sensors/S-101/log',
    );
    await user.click(relatedLogLink);
    expect(await screen.findByRole('heading', { name: 'S-101 日誌' })).toBeInTheDocument();
    const logDialog = await screen.findByRole('dialog', { name: '日誌內容' });
    expect(logDialog).toHaveTextContent('已完成排定的零點檢查');

    // Employee visits Employees tab -> read-only, no Edit/Remove/Add controls
    await user.click(screen.getByRole('link', { name: /返回感測器 S-101 資訊/ }));
    await user.click(await screen.findByRole('link', { name: /返回北港工廠的感測器列表/ }));
    await user.click(await screen.findByRole('link', { name: '員工' }));
    const empTable = await screen.findByRole('table', { name: '員工列表' });
    expect(
      within(empTable).queryByRole('columnheader', { name: '公司所屬' }),
    ).not.toBeInTheDocument();
    expect(
      within(empTable).queryByRole('button', { name: /編輯/ }),
    ).not.toBeInTheDocument();
    expect(
      within(empTable).queryByRole('button', { name: /移除/ }),
    ).not.toBeInTheDocument();
  });

  it('lets a Factory Owner create/edit/delete sensors and edit/remove employees', async () => {
    const user = userEvent.setup();
    const { queryService, authService } = setupServices();

    render(<App queryService={queryService} authService={authService} />);
    await signInAs(user, 'owner1');

    // Open F-101 -> Sensors: Owner creates a new sensor and duplicate ID is rejected
    await user.click(
      await screen.findByRole('link', { name: '北港工廠' }),
    );
    await user.click(await screen.findByRole('link', { name: '感測器' }));
    const addSensorForm = await screen.findByRole('form', {
      name: '新增感測器',
    });

    await user.type(within(addSensorForm).getByLabelText('感測器編號'), 'S-109');
    await user.type(
      within(addSensorForm).getByLabelText('廠牌'),
      'Yokogawa',
    );
    await user.type(within(addSensorForm).getByLabelText('型號'), 'TDLS8000');
    await user.type(
      within(addSensorForm).getByLabelText('資料範圍'),
      '0–5,000 ppm 二氧化碳',
    );
    await user.type(
      within(addSensorForm).getByLabelText(/備註/),
      '備援排氣分析儀',
    );
    await user.click(
      within(addSensorForm).getByRole('button', { name: '新增感測器' }),
    );
    expect(await screen.findByTestId('sensor-row-S-109')).toBeInTheDocument();

    // Duplicate ID rejected
    const dupSensorForm = await screen.findByRole('form', {
      name: '新增感測器',
    });
    await user.type(within(dupSensorForm).getByLabelText('感測器編號'), 'S-109');
    await user.type(
      within(dupSensorForm).getByLabelText('廠牌'),
      'Yokogawa',
    );
    await user.type(within(dupSensorForm).getByLabelText('型號'), 'TDLS8000');
    await user.type(
      within(dupSensorForm).getByLabelText('資料範圍'),
      '0–5,000 ppm 二氧化碳',
    );
    await user.click(
      within(dupSensorForm).getByRole('button', { name: '新增感測器' }),
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /已存在/,
    );

    // Owner opens S-109 details, edits metadata, then deletes S-109
    await user.click(screen.getByRole('link', { name: 'S-109' }));
    await user.click(
      await screen.findByRole('button', { name: '編輯感測器' }),
    );
    const editRange = screen.getByLabelText('資料範圍');
    await user.clear(editRange);
    await user.type(editRange, '0–10,000 ppm 二氧化碳');
    await user.click(screen.getByRole('button', { name: '儲存變更' }));
    expect(await screen.findByText('0–10,000 ppm 二氧化碳')).toBeInTheDocument();

    // Owner opens S-109 log (empty) and returns to delete sensor
    await user.click(screen.getByRole('link', { name: /查看感測器日誌/ }));
    expect(await screen.findByText('目前沒有日誌紀錄')).toBeInTheDocument();

    // Return to S-109 details and delete sensor
    await user.click(screen.getByRole('link', { name: /返回感測器 S-109 資訊/ }));
    await user.click(
      await screen.findByRole('button', { name: '刪除感測器' }),
    );
    await user.click(screen.getByRole('button', { name: '確認刪除' }));
    expect(await screen.findByTestId('sensor-row-S-101')).toBeInTheDocument();
    expect(screen.queryByTestId('sensor-row-S-109')).not.toBeInTheDocument();

    // Owner manages Employees: edits E-102 job title, then removes E-102
    await user.click(screen.getByRole('link', { name: '員工' }));
    const empRow = await screen.findByTestId('employee-row-E-102');
    await user.click(
      within(empRow).getByRole('button', { name: /編輯陳韋廷/ }),
    );
    expect(
      screen.queryByLabelText('員工 E-102 是否隸屬公司'),
    ).not.toBeInTheDocument();
    const titleInput = screen.getByLabelText('編輯員工 E-102 職稱');
    await user.clear(titleInput);
    await user.type(titleInput, '首席法規主管');
    await user.click(within(empRow).getByRole('button', { name: '儲存' }));

    const updatedEmpRow = await screen.findByTestId('employee-row-E-102');
    expect(
      within(updatedEmpRow).getByText('首席法規主管'),
    ).toBeInTheDocument();
    await user.click(
      within(updatedEmpRow).getByRole('button', { name: /移除陳韋廷/ }),
    );
    expect(
      screen.queryByTestId('employee-row-E-102'),
    ).not.toBeInTheDocument();
  });
});
