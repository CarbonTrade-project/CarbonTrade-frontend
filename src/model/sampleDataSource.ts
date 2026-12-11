import {
  defaultEmployeeMembershipStore,
  type EmployeeMembershipStore,
} from './membershipStore';
import type { FactoryQueryService } from './queryInterface';
import type {
  EmployeeRecord,
  ExchangeDetails,
  FactorySummary,
  LatestSaleSummary,
  PaymentStatus,
  SaleRecord,
  SensorDetails,
  SensorLogEntry,
} from './types';

export interface SampleFactoryRow {
  readonly id: string;
  readonly name: string;
  readonly carbonBalance: number;
}

export interface SampleSaleRow {
  readonly id: string;
  readonly factoryId: string;
  readonly transactionTime: string;
  readonly quantitySold: number;
  readonly unitPrice: number;
  readonly paymentStatus: PaymentStatus;
  readonly exchangeId: string;
}

export interface SampleDataset {
  readonly factories: readonly SampleFactoryRow[];
  readonly exchanges: readonly ExchangeDetails[];
  readonly sales: readonly SampleSaleRow[];
  readonly sensors: readonly SensorDetails[];
  readonly sensorLogs: readonly SensorLogEntry[];
  readonly employees: readonly EmployeeRecord[];
}

export interface SampleQueryServiceOptions {
  readonly sourceLabel?: string;
  readonly isSampleData?: boolean;
  readonly delayMs?: number;
  readonly membershipStore?: EmployeeMembershipStore;
}

export const DEFAULT_SAMPLE_DATASET: SampleDataset = {
  factories: [
    {
      id: 'F-101',
      name: 'North Harbor Plant',
      carbonBalance: 1420,
    },
    {
      id: 'F-102',
      name: 'Taichung Assembly Plant',
      carbonBalance: 860,
    },
    {
      id: 'F-103',
      name: 'Tainan Solar Annex',
      carbonBalance: 540,
    },
  ],
  exchanges: [
    {
      id: 'EX-EU',
      name: 'European Carbon Exchange',
      country: 'Germany',
      currency: 'EUR',
    },
    {
      id: 'EX-TW',
      name: 'Taiwan Carbon Exchange',
      country: 'Taiwan',
      currency: 'TWD',
    },
    {
      id: 'EX-SG',
      name: 'Singapore Climate Exchange',
      country: 'Singapore',
      currency: 'SGD',
    },
  ],
  sales: [
    {
      id: 'TR-1001',
      factoryId: 'F-101',
      transactionTime: '2026-10-12 09:30',
      quantitySold: 80,
      unitPrice: 41.0,
      paymentStatus: 'received',
      exchangeId: 'EX-EU',
    },
    {
      id: 'TR-1002',
      factoryId: 'F-101',
      transactionTime: '2026-11-04 14:15',
      quantitySold: 150,
      unitPrice: 1280.0,
      paymentStatus: 'received',
      exchangeId: 'EX-TW',
    },
    {
      id: 'TR-1003',
      factoryId: 'F-101',
      transactionTime: '2026-11-28 16:40',
      quantitySold: 120,
      unitPrice: 43.5,
      paymentStatus: 'pending',
      exchangeId: 'EX-EU',
    },
    {
      id: 'TR-2001',
      factoryId: 'F-102',
      transactionTime: '2026-10-20 11:05',
      quantitySold: 65,
      unitPrice: 42.0,
      paymentStatus: 'received',
      exchangeId: 'EX-EU',
    },
    {
      id: 'TR-2002',
      factoryId: 'F-102',
      transactionTime: '2026-11-19 10:20',
      quantitySold: 90,
      unitPrice: 58.25,
      paymentStatus: 'pending',
      exchangeId: 'EX-SG',
    },
  ],
  sensors: [
    {
      id: 'S-101',
      factoryId: 'F-101',
      manufacturer: 'Siemens',
      model: 'QPA2062-CO2',
      measurementRange: '0–2,000 ppm CO2',
      notes: 'Installed on main exhaust stack; last calibrated Q3 2026.',
    },
    {
      id: 'S-102',
      factoryId: 'F-101',
      manufacturer: 'Honeywell',
      model: 'Sensepoint XCD',
      measurementRange: '0–500 ppm CH4',
      notes: 'Perimeter standby monitor; awaiting initial telemetry log cycle.',
    },
    {
      id: 'S-201',
      factoryId: 'F-102',
      manufacturer: 'ABB',
      model: 'AO2020-URAS26',
      measurementRange: '0–1,000 ppm CO2',
      notes: 'Assembly Line B ventilation duct monitor.',
    },
    {
      id: 'S-202',
      factoryId: 'F-102',
      manufacturer: 'Vaisala',
      model: 'GMP343',
      measurementRange: '0–5,000 ppm CO2',
      notes: 'Paint curing bay continuous probe.',
    },
    {
      id: 'S-301',
      factoryId: 'F-103',
      manufacturer: 'Sensirion',
      model: 'SCD41-IND',
      measurementRange: '400–5,000 ppm CO2',
      notes: 'Cleanroom ambient baseline sensor.',
    },
    {
      id: 'S-302',
      factoryId: 'F-103',
      manufacturer: 'Testo',
      model: '6651-TH',
      measurementRange: '-20–70 C / 0–100% RH',
      notes: 'Inverter hall standby monitor; no log entries recorded.',
    },
  ],
  sensorLogs: [
    {
      id: 'LOG-101-1',
      sensorId: 'S-101',
      timestamp: '2026-11-28 08:00',
      text: 'Scheduled zero-point check completed within +/-1.5 ppm tolerance.',
    },
    {
      id: 'LOG-101-2',
      sensorId: 'S-101',
      timestamp: '2026-11-29 13:45',
      text: 'Peak exhaust flow recorded at 612 ppm CO2 during furnace shift change.',
    },
    {
      id: 'LOG-101-3',
      sensorId: 'S-101',
      timestamp: '2026-12-01 07:15',
      text: 'Firmware heartbeat normal; filter cartridge inspection scheduled.',
    },
    {
      id: 'LOG-201-1',
      sensorId: 'S-201',
      timestamp: '2026-11-22 09:10',
      text: 'Ventilation damper maintenance window logged; nominal return at 09:40.',
    },
    {
      id: 'LOG-201-2',
      sensorId: 'S-201',
      timestamp: '2026-11-30 16:00',
      text: 'Monthly drift audit passed with 0.4% variance.',
    },
    {
      id: 'LOG-202-1',
      sensorId: 'S-202',
      timestamp: '2026-11-25 11:30',
      text: 'Curing cycle batch #418 completed below emissions threshold.',
    },
    {
      id: 'LOG-301-1',
      sensorId: 'S-301',
      timestamp: '2026-11-27 10:00',
      text: 'Baseline ambient reading steady at 428 ppm CO2.',
    },
  ],
  employees: [
    {
      id: 'E-101',
      factoryId: 'F-101',
      name: 'Lin Mei-Hua',
      jobTitle: 'Plant Operations Manager',
      telephone: '02-2718-4401',
    },
    {
      id: 'E-102',
      factoryId: 'F-101',
      name: 'Chen Wei-Ting',
      jobTitle: 'Environmental Compliance Lead',
      telephone: '02-2718-4418',
    },
    {
      id: 'E-201',
      factoryId: 'F-102',
      name: 'Wang Chih-Hao',
      jobTitle: 'Facility Safety Engineer',
      telephone: '04-2359-7102',
    },
    {
      id: 'E-202',
      factoryId: 'F-102',
      name: 'Wu Pei-Shan',
      jobTitle: 'Carbon Accounting Coordinator',
      telephone: '04-2359-7115',
    },
    {
      id: 'E-301',
      factoryId: 'F-103',
      name: 'Huang Chia-Ling',
      jobTitle: 'Site Supervisor',
      telephone: '06-505-3209',
    },
  ],
};

export const SECONDARY_SAMPLE_DATASET: SampleDataset = {
  factories: [
    {
      id: 'F-901',
      name: 'Kaohsiung Port Mill',
      carbonBalance: 2100,
    },
    {
      id: 'F-902',
      name: 'Hsinchu Clean Lab',
      carbonBalance: 315,
    },
  ],
  exchanges: [
    {
      id: 'EX-JP',
      name: 'Japan Carbon Market',
      country: 'Japan',
      currency: 'JPY',
    },
  ],
  sales: [
    {
      id: 'TR-9001',
      factoryId: 'F-901',
      transactionTime: '2026-12-02 15:00',
      quantitySold: 240,
      unitPrice: 6450,
      paymentStatus: 'received',
      exchangeId: 'EX-JP',
    },
  ],
  sensors: [
    {
      id: 'S-901',
      factoryId: 'F-901',
      manufacturer: 'Yokogawa',
      model: 'TDLS8000',
      measurementRange: '0–10,000 ppm CO2',
      notes: 'Kiln stack laser analyzer.',
    },
  ],
  sensorLogs: [
    {
      id: 'LOG-901-1',
      sensorId: 'S-901',
      timestamp: '2026-12-03 08:30',
      text: 'Optical alignment verified after routine purge.',
    },
  ],
  employees: [
    {
      id: 'E-901',
      factoryId: 'F-901',
      name: 'Chang Yu-Cheng',
      jobTitle: 'Mill Director',
      telephone: '07-812-9001',
    },
    {
      id: 'E-902',
      factoryId: 'F-902',
      name: 'Tsai Yi-Chun',
      jobTitle: 'Lab Operations Lead',
      telephone: '03-577-2204',
    },
  ],
};

function delay(ms: number): Promise<void> {
  if (ms <= 0) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function findLatestSale(sales: readonly SampleSaleRow[]): LatestSaleSummary | null {
  if (sales.length === 0) {
    return null;
  }
  let latest = sales[0];
  for (let i = 1; i < sales.length; i += 1) {
    if (sales[i].transactionTime.localeCompare(latest.transactionTime) > 0) {
      latest = sales[i];
    }
  }
  return {
    transactionTime: latest.transactionTime,
    quantitySold: latest.quantitySold,
  };
}

export function createSampleQueryService(
  dataset: SampleDataset = DEFAULT_SAMPLE_DATASET,
  options: SampleQueryServiceOptions = {},
): FactoryQueryService {
  const {
    sourceLabel = 'Sample data (read-only)',
    isSampleData = true,
    delayMs = 0,
    membershipStore = defaultEmployeeMembershipStore,
  } = options;

  const exchangeMap = new Map<string, ExchangeDetails>(
    dataset.exchanges.map((exchange) => [exchange.id, exchange]),
  );

  function toFactorySummary(factory: SampleFactoryRow): FactorySummary {
    const factorySales = dataset.sales.filter((sale) => sale.factoryId === factory.id);
    return {
      id: factory.id,
      name: factory.name,
      // Read carbon balance directly from the factory record without deducting sales.
      carbonBalance: factory.carbonBalance,
      latestSale: findLatestSale(factorySales),
    };
  }

  return {
    sourceLabel,
    isSampleData,

    async listFactories(): Promise<readonly FactorySummary[]> {
      await delay(delayMs);
      return dataset.factories.map(toFactorySummary);
    },

    async getFactoryById(factoryId: string): Promise<FactorySummary | null> {
      await delay(delayMs);
      const factory = dataset.factories.find((item) => item.id === factoryId);
      return factory ? toFactorySummary(factory) : null;
    },

    async getSaleRecordsByFactory(factoryId: string): Promise<readonly SaleRecord[]> {
      await delay(delayMs);
      return dataset.sales
        .filter((sale) => sale.factoryId === factoryId)
        .sort((a, b) => b.transactionTime.localeCompare(a.transactionTime))
        .map((sale) => {
          const exchange = exchangeMap.get(sale.exchangeId);
          return {
            id: sale.id,
            factoryId: sale.factoryId,
            transactionTime: sale.transactionTime,
            quantitySold: sale.quantitySold,
            unitPrice: sale.unitPrice,
            currency: exchange?.currency ?? '—',
            paymentStatus: sale.paymentStatus,
            exchangeId: sale.exchangeId,
            exchangeName: exchange?.name ?? sale.exchangeId,
          };
        });
    },

    async getExchangeById(exchangeId: string): Promise<ExchangeDetails | null> {
      await delay(delayMs);
      return exchangeMap.get(exchangeId) ?? null;
    },

    async getSensorsByFactory(factoryId: string): Promise<readonly SensorDetails[]> {
      await delay(delayMs);
      return dataset.sensors.filter((sensor) => sensor.factoryId === factoryId);
    },

    async getSensorById(
      factoryId: string,
      sensorId: string,
    ): Promise<SensorDetails | null> {
      await delay(delayMs);
      return (
        dataset.sensors.find(
          (sensor) => sensor.factoryId === factoryId && sensor.id === sensorId,
        ) ?? null
      );
    },

    async getSensorLog(
      factoryId: string,
      sensorId: string,
    ): Promise<readonly SensorLogEntry[]> {
      await delay(delayMs);
      const sensor = dataset.sensors.find(
        (item) => item.factoryId === factoryId && item.id === sensorId,
      );
      if (!sensor) {
        return [];
      }
      return dataset.sensorLogs
        .filter((entry) => entry.sensorId === sensor.id)
        .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
    },

    async getEmployeesByFactory(factoryId: string): Promise<readonly EmployeeRecord[]> {
      await delay(delayMs);
      const seeded = dataset.employees.filter(
        (employee) => employee.factoryId === factoryId,
      );
      const added = membershipStore.getEmployeesByFactory(factoryId);
      const seen = new Set(seeded.map((item) => item.id));
      return [...seeded, ...added.filter((item) => !seen.has(item.id))];
    },
  };
}

export function createFailingQueryService(
  failureMessage = 'Sample data source could not be read.',
  sourceLabel = 'Sample data (simulated read failure)',
): FactoryQueryService {
  const fail = async <T,>(): Promise<T> => {
    throw new Error(failureMessage);
  };

  return {
    sourceLabel,
    isSampleData: true,
    listFactories: () => fail(),
    getFactoryById: () => fail(),
    getSaleRecordsByFactory: () => fail(),
    getExchangeById: () => fail(),
    getSensorsByFactory: () => fail(),
    getSensorById: () => fail(),
    getSensorLog: () => fail(),
    getEmployeesByFactory: () => fail(),
  };
}

export const defaultSampleQueryService: FactoryQueryService = createSampleQueryService(
  DEFAULT_SAMPLE_DATASET,
);
