import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';
import type { FactoryQueryService } from './model/queryInterface';
import { createSampleAuthService } from './dev-api/sampleAuthService';
import {
  createSampleQueryService,
  defaultSampleQueryService,
} from './dev-api/sampleDataService';
import { createFailingQueryService } from './dev-api/failingQueryService';
import {
  DEFAULT_SAMPLE_DATASET,
  SECONDARY_SAMPLE_DATASET,
} from './mocks/mockDatasets';
import type { FactorySummary, SaleRecord } from './model/types';

function createSignedInAuthService() {
  return createSampleAuthService({
    initialUser: {
      id: 'USR-OWNER-1',
      username: 'owner1',
      displayName: 'Lin Mei-Hua (Owner)',
      role: 'owner',
      ownedFactoryIds: ['F-101', 'F-102', 'F-103'],
      assignedFactoryIds: [],
    },
  });
}

function createDeferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('CarbonTrade Factory Query UI', () => {
  beforeEach(() => {
    window.location.hash = '#/';
  });

  it('displays the sample data badge, exact carbon balances, latest sale summary, and no-sales message on the factory list', async () => {
    render(<App queryService={defaultSampleQueryService} />);

    expect(screen.getByRole('status', { name: '資料來源狀態' })).toHaveTextContent(
      /範例資料/,
    );

    const cardF101 = await screen.findByTestId('factory-card-F-101');
    expect(within(cardF101).getByText('北港工廠')).toBeInTheDocument();
    expect(within(cardF101).getByTestId('factory-balance-F-101')).toHaveTextContent(
      '1,420 單位',
    );
    expect(within(cardF101).getByTestId('factory-latest-sale-F-101')).toHaveTextContent(
      '2026-11-28',
    );
    expect(within(cardF101).getByTestId('factory-latest-sale-F-101')).toHaveTextContent(
      '120 單位',
    );

    const cardF103 = screen.getByTestId('factory-card-F-103');
    expect(within(cardF103).getByText('台南太陽能廠')).toBeInTheDocument();
    expect(within(cardF103).getByTestId('factory-balance-F-103')).toHaveTextContent(
      '540 單位',
    );
    expect(within(cardF103).getByTestId('factory-latest-sale-F-103')).toHaveTextContent(
      '尚無交易紀錄',
    );
  });

  it('opens sale records directly on factory selection, filters by exchange without leaking other factories, opens exchange details, and preserves carbon balance', async () => {
    const user = userEvent.setup();
    render(<App queryService={defaultSampleQueryService} />);

    await user.click(await screen.findByRole('link', { name: '北港工廠' }));

    expect(await screen.findByRole('heading', { name: '北港工廠' })).toBeInTheDocument();
    expect(screen.getByTestId('factory-carbon-balance')).toHaveTextContent('1,420 單位');

    // All 3 sales for F-101 appear initially; F-102's sale at EX-EU does not appear.
    expect(screen.getByTestId('sale-row-TR-1001')).toBeInTheDocument();
    expect(screen.getByTestId('sale-row-TR-1002')).toBeInTheDocument();
    expect(screen.getByTestId('sale-row-TR-1003')).toBeInTheDocument();
    expect(screen.queryByTestId('sale-row-TR-2001')).not.toBeInTheDocument();

    // Check quantity, unit price in exchange currency, and payment status text.
    const row1003 = screen.getByTestId('sale-row-TR-1003');
    expect(within(row1003).getByText('120 單位')).toBeInTheDocument();
    expect(within(row1003).getByText('43.50 EUR')).toBeInTheDocument();
    expect(within(row1003).getByText('待收款')).toBeInTheDocument();

    const row1002 = screen.getByTestId('sale-row-TR-1002');
    expect(within(row1002).getByText('1,280.00 TWD')).toBeInTheDocument();
    expect(within(row1002).getByText('已收款')).toBeInTheDocument();

    // Filter by European Carbon Exchange (shared by F-101 and F-102).
    const exchangeSelect = screen.getByLabelText('交易所');
    await user.selectOptions(exchangeSelect, 'EX-EU');

    expect(screen.getByTestId('sale-row-TR-1001')).toBeInTheDocument();
    expect(screen.getByTestId('sale-row-TR-1003')).toBeInTheDocument();
    expect(screen.queryByTestId('sale-row-TR-1002')).not.toBeInTheDocument();
    expect(screen.queryByTestId('sale-row-TR-2001')).not.toBeInTheDocument();

    // Select All exchanges again.
    await user.selectOptions(exchangeSelect, '');
    expect(screen.getByTestId('sale-row-TR-1002')).toBeInTheDocument();

    // Open exchange details from a sale record and verify return link to same factory.
    const exchangeLinks = screen.getAllByRole('link', {
      name: '歐洲碳交易所',
    });
    await user.click(exchangeLinks[0]);

    expect(
      await screen.findByRole('heading', { name: '歐洲碳交易所' }),
    ).toBeInTheDocument();
    expect(screen.getByText('德國')).toBeInTheDocument();
    expect(screen.getByText('EUR')).toBeInTheDocument();

    await user.click(
      screen.getByRole('link', { name: /返回北港工廠的交易紀錄/ }),
    );
    expect(await screen.findByRole('heading', { name: '北港工廠' })).toBeInTheDocument();

    // Return to factory list and verify carbon balance is unchanged from source.
    await user.click(screen.getByRole('link', { name: /返回工廠列表/ }));
    const balanceAfter = await screen.findByTestId('factory-balance-F-101');
    expect(balanceAfter).toHaveTextContent(
      `${DEFAULT_SAMPLE_DATASET.factories[0].carbonBalance.toLocaleString('zh-TW')} 單位`,
    );
  });

  it('handles a factory with no sale records while still allowing sensors and employees tabs', async () => {
    const user = userEvent.setup();
    render(
      <App
        queryService={defaultSampleQueryService}
        authService={createSignedInAuthService()}
      />,
    );

    await user.click(await screen.findByRole('link', { name: '台南太陽能廠' }));

    expect(await screen.findByRole('heading', { name: '台南太陽能廠' })).toBeInTheDocument();
    expect(screen.getByText('尚無交易紀錄')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: '感測器' }));
    expect(await screen.findByTestId('sensor-row-S-301')).toBeInTheDocument();
    expect(screen.queryByTestId('sensor-row-S-101')).not.toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: '員工' }));
    expect(await screen.findByText('黃佳玲')).toBeInTheDocument();
    expect(screen.getByText('06-505-3209')).toBeInTheDocument();
  });

  it('connects sensor list, sensor details, and sensor log including empty log state', async () => {
    const user = userEvent.setup();
    render(
      <App
        queryService={defaultSampleQueryService}
        authService={createSignedInAuthService()}
      />,
    );

    await user.click(await screen.findByRole('link', { name: '北港工廠' }));
    await user.click(await screen.findByRole('link', { name: '感測器' }));

    expect(await screen.findByTestId('sensor-row-S-101')).toBeInTheDocument();
    expect(screen.getByTestId('sensor-row-S-102')).toBeInTheDocument();
    expect(screen.queryByTestId('sensor-row-S-201')).not.toBeInTheDocument();

    // Find sensor by ID and open its details.
    await user.type(screen.getByLabelText('依感測器編號搜尋'), 'S-101');
    expect(screen.getByTestId('sensor-row-S-101')).toBeInTheDocument();
    expect(screen.queryByTestId('sensor-row-S-102')).not.toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'S-101' }));
    expect(await screen.findByText('Siemens')).toBeInTheDocument();
    expect(screen.getByText('QPA2062-CO2')).toBeInTheDocument();
    expect(screen.getByText('0–2,000 ppm 二氧化碳')).toBeInTheDocument();
    expect(
      screen.getByText(/安裝於主排氣管/),
    ).toBeInTheDocument();

    // Open populated log for S-101.
    await user.click(screen.getByRole('link', { name: /查看感測器日誌/ }));
    const logRow = await screen.findByTestId('sensor-log-row-LOG-101-1');
    expect(logRow).toBeInTheDocument();
    await user.click(
      within(logRow).getByRole('button', { name: '查看日誌內容' }),
    );
    const logDialog = screen.getByRole('dialog', { name: '日誌內容' });
    expect(logDialog).toHaveClass('modal-panel-large');
    expect(logDialog).toHaveTextContent('已完成排定的零點檢查');
    await user.click(screen.getByRole('button', { name: '關閉彈出視窗' }));
    expect(screen.queryByRole('columnheader', { name: '日誌類型' })).not.toBeInTheDocument();
    expect(screen.queryByRole('columnheader', { name: '關聯異常' })).not.toBeInTheDocument();

    // Navigate back to sensor list and inspect S-102 (empty log).
    await user.click(screen.getByRole('link', { name: /返回感測器 S-101 資訊/ }));
    await user.click(await screen.findByRole('link', { name: /返回北港工廠的感測器列表/ }));
    await user.click(await screen.findByRole('link', { name: 'S-102' }));
    await user.click(await screen.findByRole('link', { name: /查看感測器日誌/ }));

    expect(await screen.findByText('目前沒有日誌紀錄')).toBeInTheDocument();
  });

  it('keeps the selected factory across tabs and updates employees when changing factory', async () => {
    const user = userEvent.setup();
    render(
      <App
        queryService={defaultSampleQueryService}
        authService={createSignedInAuthService()}
      />,
    );

    await user.click(await screen.findByRole('link', { name: '北港工廠' }));
    await user.click(await screen.findByRole('link', { name: '員工' }));

    expect(await screen.findByText('林美華')).toBeInTheDocument();
    expect(screen.getByText('02-2718-4401')).toBeInTheDocument();
    expect(screen.queryByText('王志豪')).not.toBeInTheDocument();

    // Go back to factory list and select Taichung Assembly Plant.
    await user.click(screen.getByRole('link', { name: /返回工廠列表/ }));
    await user.click(await screen.findByRole('link', { name: '台中組裝廠' }));
    await user.click(await screen.findByRole('link', { name: '員工' }));

    expect(await screen.findByText('王志豪')).toBeInTheDocument();
    expect(screen.getByText('04-2359-7102')).toBeInTheDocument();
    expect(screen.queryByText('林美華')).not.toBeInTheDocument();
  });

  it('renders a second dataset through the same query interface and distinguishes read failures from empty results', async () => {
    const secondaryService = createSampleQueryService(SECONDARY_SAMPLE_DATASET, {
      sourceLabel: 'Sample data — Dataset B',
    });

    const { rerender } = render(<App queryService={secondaryService} />);

    expect(await screen.findByText('高雄港區工廠')).toBeInTheDocument();
    expect(screen.getByTestId('factory-balance-F-901')).toHaveTextContent('2,100 單位');
    expect(screen.getByText('新竹潔淨實驗室')).toBeInTheDocument();
    expect(screen.queryByText('北港工廠')).not.toBeInTheDocument();

    // Swap to an empty dataset.
    const emptyService = createSampleQueryService({
      factories: [],
      exchanges: [],
      sales: [],
      sensors: [],
      sensorLogs: [],
      employees: [],
    });
    rerender(<App queryService={emptyService} />);

    expect(await screen.findByText('目前沒有工廠資料')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();

    // Swap to a failing data source — must show a different message than empty result.
    const failingService = createFailingQueryService('Upstream query failed (503).');
    rerender(<App queryService={failingService} />);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('讀取失敗');
    expect(alert).toHaveTextContent('Upstream query failed (503).');
    expect(screen.queryByText('目前沒有工廠資料')).not.toBeInTheDocument();
  });

  it('ignores a late query response from a previous factory and removes previous filter on factory change', async () => {
    const user = userEvent.setup();
    const slowFactoryADeferred = createDeferred<FactorySummary | null>();
    const slowSalesADeferred = createDeferred<readonly SaleRecord[]>();

    const baseService = createSampleQueryService(DEFAULT_SAMPLE_DATASET);
    const racingService: FactoryQueryService = {
      ...baseService,
      getFactoryById(factoryId: string) {
        if (factoryId === 'F-101') {
          return slowFactoryADeferred.promise;
        }
        return baseService.getFactoryById(factoryId);
      },
      getSaleRecordsByFactory(factoryId: string) {
        if (factoryId === 'F-101') {
          return slowSalesADeferred.promise;
        }
        return baseService.getSaleRecordsByFactory(factoryId);
      },
    };

    window.location.hash = '#/factories/F-101/sales';
    render(<App queryService={racingService} />);

    // While F-101 is still loading, switch directly to F-102.
    expect(screen.getByText(/正在載入交易紀錄/)).toBeInTheDocument();

    await act(async () => {
      window.location.hash = '#/factories/F-102/sales';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });

    // F-102 finishes quickly and renders.
    expect(await screen.findByRole('heading', { name: '台中組裝廠' })).toBeInTheDocument();
    expect(screen.getByTestId('sale-row-TR-2001')).toBeInTheDocument();

    // Apply an exchange filter on F-102.
    await user.selectOptions(screen.getByLabelText('交易所'), 'EX-EU');
    expect(screen.queryByTestId('sale-row-TR-2002')).not.toBeInTheDocument();

    // Now the late F-101 responses arrive — they MUST NOT replace F-102!
    const [factoryA, salesA] = await Promise.all([
      baseService.getFactoryById('F-101'),
      baseService.getSaleRecordsByFactory('F-101'),
    ]);

    await act(async () => {
      slowFactoryADeferred.resolve(factoryA);
      slowSalesADeferred.resolve(salesA);
      await Promise.resolve();
    });

    expect(screen.getByRole('heading', { name: '台中組裝廠' })).toBeInTheDocument();
    expect(screen.queryByText('北港工廠')).not.toBeInTheDocument();
    expect(screen.queryByTestId('sale-row-TR-1001')).not.toBeInTheDocument();

    // Switching to F-101 now clears the previous EX-EU filter so all F-101 sales appear.
    await act(async () => {
      window.location.hash = '#/factories/F-101/sales';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });

    expect(await screen.findByRole('heading', { name: '北港工廠' })).toBeInTheDocument();
    expect(screen.getByLabelText('交易所')).toHaveValue('');
    expect(screen.getByTestId('sale-row-TR-1002')).toBeInTheDocument();
  });

  it('shows a record-not-found message and back link for invalid factory, exchange, and sensor IDs', async () => {
    const user = userEvent.setup();
    window.location.hash = '#/factories/INVALID-FACTORY/sales';
    render(
      <App
        queryService={defaultSampleQueryService}
        authService={createSignedInAuthService()}
      />,
    );

    expect(await screen.findByText('找不到資料')).toBeInTheDocument();
    expect(
      screen.getByText('找不到工廠「INVALID-FACTORY」。'),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /返回工廠列表/ }));
    expect(await screen.findByRole('heading', { name: '工廠列表' })).toBeInTheDocument();

    // Invalid exchange ID preserves return link to factory sale records.
    await act(async () => {
      window.location.hash = '#/factories/F-101/exchanges/INVALID-EX';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(await screen.findByText('找不到交易所「INVALID-EX」。')).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: /返回交易紀錄/ }));
    expect(await screen.findByRole('heading', { name: '北港工廠' })).toBeInTheDocument();

    // Invalid sensor ID on sensor log preserves return link to factory sensor list.
    await act(async () => {
      window.location.hash = '#/factories/F-101/sensors/INVALID-SENSOR/log';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(
      await screen.findByText('北港工廠 找不到感測器「INVALID-SENSOR」。'),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: /返回感測器列表/ }));
    expect(await screen.findByTestId('sensor-row-S-101')).toBeInTheDocument();
  });
});
