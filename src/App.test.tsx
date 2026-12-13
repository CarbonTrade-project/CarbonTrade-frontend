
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

    expect(screen.getByRole('status', { name: 'Data source status' })).toHaveTextContent(
      /sample data/i,
    );

    const cardF101 = await screen.findByTestId('factory-card-F-101');
    expect(within(cardF101).getByText('North Harbor Plant')).toBeInTheDocument();
    expect(within(cardF101).getByTestId('factory-balance-F-101')).toHaveTextContent(
      '1,420 unit',
    );
    expect(within(cardF101).getByTestId('factory-latest-sale-F-101')).toHaveTextContent(
      '2026-11-28',
    );
    expect(within(cardF101).getByTestId('factory-latest-sale-F-101')).toHaveTextContent(
      '120 unit',
    );

    const cardF103 = screen.getByTestId('factory-card-F-103');
    expect(within(cardF103).getByText('Tainan Solar Annex')).toBeInTheDocument();
    expect(within(cardF103).getByTestId('factory-balance-F-103')).toHaveTextContent(
      '540 unit',
    );
    expect(within(cardF103).getByTestId('factory-latest-sale-F-103')).toHaveTextContent(
      'No sale records',
    );
  });

  it('opens sale records directly on factory selection, filters by exchange without leaking other factories, opens exchange details, and preserves carbon balance', async () => {
    const user = userEvent.setup();
    render(<App queryService={defaultSampleQueryService} />);

    await user.click(await screen.findByRole('link', { name: 'North Harbor Plant' }));

    expect(await screen.findByRole('heading', { name: 'North Harbor Plant' })).toBeInTheDocument();
    expect(screen.getByTestId('factory-carbon-balance')).toHaveTextContent('1,420 unit');

    // All 3 sales for F-101 appear initially; F-102's sale at EX-EU does not appear.
    expect(screen.getByTestId('sale-row-TR-1001')).toBeInTheDocument();
    expect(screen.getByTestId('sale-row-TR-1002')).toBeInTheDocument();
    expect(screen.getByTestId('sale-row-TR-1003')).toBeInTheDocument();
    expect(screen.queryByTestId('sale-row-TR-2001')).not.toBeInTheDocument();

    // Check quantity, unit price in exchange currency, and payment status text.
    const row1003 = screen.getByTestId('sale-row-TR-1003');
    expect(within(row1003).getByText('120 unit')).toBeInTheDocument();
    expect(within(row1003).getByText('43.50 EUR')).toBeInTheDocument();
    expect(within(row1003).getByText('Pending')).toBeInTheDocument();

    const row1002 = screen.getByTestId('sale-row-TR-1002');
    expect(within(row1002).getByText('1,280.00 TWD')).toBeInTheDocument();
    expect(within(row1002).getByText('Received')).toBeInTheDocument();

    // Filter by European Carbon Exchange (shared by F-101 and F-102).
    const exchangeSelect = screen.getByLabelText('Exchange');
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
      name: 'European Carbon Exchange',
    });
    await user.click(exchangeLinks[0]);

    expect(
      await screen.findByRole('heading', { name: 'European Carbon Exchange' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Germany')).toBeInTheDocument();
    expect(screen.getByText('EUR')).toBeInTheDocument();

    await user.click(
      screen.getByRole('link', { name: /Back to North Harbor Plant sale records/i }),
    );
    expect(await screen.findByRole('heading', { name: 'North Harbor Plant' })).toBeInTheDocument();

    // Return to factory list and verify carbon balance is unchanged from source.
    await user.click(screen.getByRole('link', { name: /Back to factory list/i }));
    const balanceAfter = await screen.findByTestId('factory-balance-F-101');
    expect(balanceAfter).toHaveTextContent(
      `${DEFAULT_SAMPLE_DATASET.factories[0].carbonBalance.toLocaleString('en-US')} unit`,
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

    await user.click(await screen.findByRole('link', { name: 'Tainan Solar Annex' }));

    expect(await screen.findByRole('heading', { name: 'Tainan Solar Annex' })).toBeInTheDocument();
    expect(screen.getByText('No sale records')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Sensors' }));
    expect(await screen.findByTestId('sensor-row-S-301')).toBeInTheDocument();
    expect(screen.queryByTestId('sensor-row-S-101')).not.toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Employees' }));
    expect(await screen.findByText('Huang Chia-Ling')).toBeInTheDocument();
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

    await user.click(await screen.findByRole('link', { name: 'North Harbor Plant' }));
    await user.click(await screen.findByRole('link', { name: 'Sensors' }));

    expect(await screen.findByTestId('sensor-row-S-101')).toBeInTheDocument();
    expect(screen.getByTestId('sensor-row-S-102')).toBeInTheDocument();
    expect(screen.queryByTestId('sensor-row-S-201')).not.toBeInTheDocument();

    // Find sensor by ID and open its details.
    await user.type(screen.getByLabelText('Find sensor by ID'), 'S-101');
    expect(screen.getByTestId('sensor-row-S-101')).toBeInTheDocument();
    expect(screen.queryByTestId('sensor-row-S-102')).not.toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'S-101' }));
    expect(await screen.findByText('Siemens')).toBeInTheDocument();
    expect(screen.getByText('QPA2062-CO2')).toBeInTheDocument();
    expect(screen.getByText('0–2,000 ppm CO2')).toBeInTheDocument();
    expect(
      screen.getByText(/Installed on main exhaust stack/i),
    ).toBeInTheDocument();

    // Open populated log for S-101.
    await user.click(screen.getByRole('link', { name: /Open sensor log/i }));
    expect(await screen.findByTestId('sensor-log-row-LOG-101-1')).toBeInTheDocument();
    expect(
      screen.getByText(/Scheduled zero-point check completed/i),
    ).toBeInTheDocument();

    // Navigate back to sensor list and inspect S-102 (empty log).
    await user.click(screen.getByRole('link', { name: /Back to sensor S-101 details/i }));
    await user.click(await screen.findByRole('link', { name: /Back to North Harbor Plant sensors/i }));
    await user.click(await screen.findByRole('link', { name: 'S-102' }));
    await user.click(await screen.findByRole('link', { name: /Open sensor log/i }));

    expect(await screen.findByText('Sensor log is empty')).toBeInTheDocument();
  });

  it('keeps the selected factory across tabs and updates employees when changing factory', async () => {
    const user = userEvent.setup();
    render(
      <App
        queryService={defaultSampleQueryService}
        authService={createSignedInAuthService()}
      />,
    );

    await user.click(await screen.findByRole('link', { name: 'North Harbor Plant' }));
    await user.click(await screen.findByRole('link', { name: 'Employees' }));

    expect(await screen.findByText('Lin Mei-Hua')).toBeInTheDocument();
    expect(screen.getByText('02-2718-4401')).toBeInTheDocument();
    expect(screen.queryByText('Wang Chih-Hao')).not.toBeInTheDocument();

    // Go back to factory list and select Taichung Assembly Plant.
    await user.click(screen.getByRole('link', { name: /Back to factory list/i }));
    await user.click(await screen.findByRole('link', { name: 'Taichung Assembly Plant' }));
    await user.click(await screen.findByRole('link', { name: 'Employees' }));

    expect(await screen.findByText('Wang Chih-Hao')).toBeInTheDocument();
    expect(screen.getByText('04-2359-7102')).toBeInTheDocument();
    expect(screen.queryByText('Lin Mei-Hua')).not.toBeInTheDocument();
  });

  it('renders a second dataset through the same query interface and distinguishes read failures from empty results', async () => {
    const secondaryService = createSampleQueryService(SECONDARY_SAMPLE_DATASET, {
      sourceLabel: 'Sample data — Dataset B',
    });

    const { rerender } = render(<App queryService={secondaryService} />);

    expect(await screen.findByText('Kaohsiung Port Mill')).toBeInTheDocument();
    expect(screen.getByTestId('factory-balance-F-901')).toHaveTextContent('2,100 unit');
    expect(screen.getByText('Hsinchu Clean Lab')).toBeInTheDocument();
    expect(screen.queryByText('North Harbor Plant')).not.toBeInTheDocument();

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

    expect(await screen.findByText('No factories available')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();

    // Swap to a failing data source — must show a different message than empty result.
    const failingService = createFailingQueryService('Upstream query failed (503).');
    rerender(<App queryService={failingService} />);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Read failure');
    expect(alert).toHaveTextContent('Upstream query failed (503).');
    expect(screen.queryByText('No factories available')).not.toBeInTheDocument();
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
    expect(screen.getByText(/Loading sale records/i)).toBeInTheDocument();

    await act(async () => {
      window.location.hash = '#/factories/F-102/sales';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });

    // F-102 finishes quickly and renders.
    expect(await screen.findByRole('heading', { name: 'Taichung Assembly Plant' })).toBeInTheDocument();
    expect(screen.getByTestId('sale-row-TR-2001')).toBeInTheDocument();

    // Apply an exchange filter on F-102.
    await user.selectOptions(screen.getByLabelText('Exchange'), 'EX-EU');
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

    expect(screen.getByRole('heading', { name: 'Taichung Assembly Plant' })).toBeInTheDocument();
    expect(screen.queryByText('North Harbor Plant')).not.toBeInTheDocument();
    expect(screen.queryByTestId('sale-row-TR-1001')).not.toBeInTheDocument();

    // Switching to F-101 now clears the previous EX-EU filter so all F-101 sales appear.
    await act(async () => {
      window.location.hash = '#/factories/F-101/sales';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });

    expect(await screen.findByRole('heading', { name: 'North Harbor Plant' })).toBeInTheDocument();
    expect(screen.getByLabelText('Exchange')).toHaveValue('');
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

    expect(await screen.findByText('Record not found')).toBeInTheDocument();
    expect(
      screen.getByText('Factory "INVALID-FACTORY" does not exist.'),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /Back to factory list/i }));
    expect(await screen.findByRole('heading', { name: 'Factories' })).toBeInTheDocument();

    // Invalid exchange ID preserves return link to factory sale records.
    await act(async () => {
      window.location.hash = '#/factories/F-101/exchanges/INVALID-EX';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(await screen.findByText('Exchange "INVALID-EX" does not exist.')).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: /Back to sale records/i }));
    expect(await screen.findByRole('heading', { name: 'North Harbor Plant' })).toBeInTheDocument();

    // Invalid sensor ID on sensor log preserves return link to factory sensor list.
    await act(async () => {
      window.location.hash = '#/factories/F-101/sensors/INVALID-SENSOR/log';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(
      await screen.findByText('Sensor "INVALID-SENSOR" does not exist at North Harbor Plant.'),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: /Back to sensor list/i }));
    expect(await screen.findByTestId('sensor-row-S-101')).toBeInTheDocument();
  });
});
