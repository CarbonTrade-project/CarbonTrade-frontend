import {
  defaultEmployeeMembershipStore,
  type EmployeeMembershipStore,
} from './membershipStore';
import type { FactoryQueryService } from './queryInterface';
import type {
  AnomalyRecord,
  CreateFactoryInput,
  CreateAnomalyInput,
  CreateEmployeeInput,
  CreateSensorInput,
  CreateSensorLogInput,
  EmployeeRecord,
  ExchangeDetails,
  FactorySummary,
  LatestSaleSummary,
  PaymentStatus,
  SaleRecord,
  SensorDetails,
  SensorLogEntry,
  UpdateAnomalyInput,
  UpdateEmployeeInput,
  UpdateSensorInput,
  UpdateSensorLogInput,
} from './types';

export interface SampleFactoryRow {
  readonly id: string;
  readonly name: string;
  readonly carbonBalance: number;
  readonly address?: string;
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
  readonly anomalies?: readonly AnomalyRecord[];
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
      name: '北港工廠',
      carbonBalance: 1420,
    },
    {
      id: 'F-102',
      name: '台中組裝廠',
      carbonBalance: 860,
    },
    {
      id: 'F-103',
      name: '台南太陽能廠',
      carbonBalance: 540,
    },
  ],
  exchanges: [
    {
      id: 'EX-EU',
      name: '歐洲碳交易所',
      country: '德國',
      currency: 'EUR',
    },
    {
      id: 'EX-TW',
      name: '台灣碳權交易所',
      country: '台灣',
      currency: 'TWD',
    },
    {
      id: 'EX-SG',
      name: '新加坡氣候交易所',
      country: '新加坡',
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
      measurementRange: '0–2,000 ppm 二氧化碳',
      notes: '安裝於主排氣管；最近一次校正為 2026 年第三季。',
    },
    {
      id: 'S-102',
      factoryId: 'F-101',
      manufacturer: 'Honeywell',
      model: 'Sensepoint XCD',
      measurementRange: '0–500 ppm 甲烷',
      notes: '周界備援監測器；等待首次遙測紀錄。',
    },
    {
      id: 'S-201',
      factoryId: 'F-102',
      manufacturer: 'ABB',
      model: 'AO2020-URAS26',
      measurementRange: '0–1,000 ppm 二氧化碳',
      notes: 'B 組裝線通風管監測器。',
    },
    {
      id: 'S-202',
      factoryId: 'F-102',
      manufacturer: 'Vaisala',
      model: 'GMP343',
      measurementRange: '0–5,000 ppm 二氧化碳',
      notes: '塗裝固化區連續監測探頭。',
    },
    {
      id: 'S-301',
      factoryId: 'F-103',
      manufacturer: 'Sensirion',
      model: 'SCD41-IND',
      measurementRange: '400–5,000 ppm 二氧化碳',
      notes: '無塵室環境基準感測器。',
    },
    {
      id: 'S-302',
      factoryId: 'F-103',
      manufacturer: 'Testo',
      model: '6651-TH',
      measurementRange: '-20–70°C／相對濕度 0–100%',
      notes: '變流器室備援監測器；目前尚無日誌紀錄。',
    },
  ],
  sensorLogs: [
    {
      id: 'LOG-101-1',
      sensorId: 'S-101',
      timestamp: '2026-11-28 08:00',
      logType: '正常',
      text: '已完成排定的零點檢查，偏差在 ±1.5 ppm 容許範圍內。',
    },
    {
      id: 'LOG-101-2',
      sensorId: 'S-101',
      timestamp: '2026-11-29 13:45',
      logType: '異常',
      text: '爐區交班期間測得排氣二氧化碳峰值 612 ppm。',
    },
    {
      id: 'LOG-101-3',
      sensorId: 'S-101',
      timestamp: '2026-12-01 07:15',
      logType: '正常',
      text: '韌體心跳訊號正常；已排定濾芯檢查。',
    },
    {
      id: 'LOG-201-1',
      sensorId: 'S-201',
      timestamp: '2026-11-22 09:10',
      logType: '正常',
      text: '已記錄通風閥維護時段，預計於 09:40 恢復正常。',
    },
    {
      id: 'LOG-201-2',
      sensorId: 'S-201',
      timestamp: '2026-11-30 16:00',
      logType: '正常',
      text: '每月漂移檢查通過，偏差為 0.4%。',
    },
    {
      id: 'LOG-202-1',
      sensorId: 'S-202',
      timestamp: '2026-11-25 11:30',
      logType: '正常',
      text: '第 418 批固化製程已完成，排放值低於門檻。',
    },
    {
      id: 'LOG-301-1',
      sensorId: 'S-301',
      timestamp: '2026-11-27 10:00',
      logType: '正常',
      text: '環境基準讀值穩定，二氧化碳濃度為 428 ppm。',
    },
  ],
  anomalies: [
    {
      id: 'E000000001',
      factoryId: 'F-101',
      sensorId: 'S-101',
      type: '資料範圍',
      description: '歷史用電負載小於 400',
      resolutionStatus: 'resolved',
      logIds: [],
      handlerEmployeeIds: [],
    },
    {
      id: 'E000000002',
      factoryId: 'F-101',
      sensorId: 'S-101',
      type: '資料範圍',
      description: '電壓值大於 300',
      resolutionStatus: 'resolved',
      logIds: [],
      handlerEmployeeIds: [],
    },
    {
      id: 'E000000003',
      factoryId: 'F-101',
      sensorId: 'S-101',
      type: '感測器故障',
      description: 'Vaisala PTB210 感測器故障',
      resolutionStatus: 'unresolved',
      logIds: [],
      handlerEmployeeIds: [],
    },
    {
      id: 'ANM-101',
      factoryId: 'F-101',
      sensorId: 'S-101',
      type: '二氧化碳排氣濃度尖峰',
      description:
        '爐區交班期間排氣濃度峰值達 612 ppm，超過 500 ppm 的正常基準。',
      resolutionStatus: 'unresolved',
      logIds: ['LOG-101-2'],
      handlerEmployeeIds: [],
    },
    {
      id: 'ANM-102',
      factoryId: 'F-101',
      sensorId: 'S-101',
      type: '濾芯耗損',
      description:
        '進氣濾網檢查發現粉塵提早堆積，已訂購替換濾芯。',
      resolutionStatus: 'in-progress',
      logIds: ['LOG-101-3'],
      handlerEmployeeIds: ['E-102'],
    },
    {
      id: 'ANM-103',
      factoryId: 'F-101',
      sensorId: 'S-101',
      type: '零點校正漂移',
      description:
        '排定檢查前發現零點偏移 +1.4 ppm，重新校正後已回到容許範圍。',
      resolutionStatus: 'resolved',
      logIds: ['LOG-101-1'],
      handlerEmployeeIds: ['E-101', 'USR-EMP-1'],
    },
    {
      id: 'ANM-201',
      factoryId: 'F-102',
      sensorId: 'S-201',
      type: '風閥反應延遲',
      description: '維護期間通風閥比預定時間晚 5 分鐘恢復正常。',
      resolutionStatus: 'resolved',
      logIds: ['LOG-201-1'],
      handlerEmployeeIds: ['E-201'],
    },
  ],
  employees: [
    {
      id: 'E-101',
      factoryId: 'F-101',
      name: '林美華',
      jobTitle: '廠務營運經理',
      telephone: '02-2718-4401',
      isCompanyEmployee: true,
    },
    {
      id: 'E-102',
      factoryId: 'F-101',
      name: '陳韋廷',
      jobTitle: '環境法規主管',
      telephone: '02-2718-4418',
      isCompanyEmployee: false,
    },
    {
      id: 'E-201',
      factoryId: 'F-102',
      name: '王志豪',
      jobTitle: '廠區安全工程師',
      telephone: '04-2359-7102',
      isCompanyEmployee: true,
    },
    {
      id: 'E-202',
      factoryId: 'F-102',
      name: '吳佩珊',
      jobTitle: '碳盤查專員',
      telephone: '04-2359-7115',
      isCompanyEmployee: false,
    },
    {
      id: 'E-301',
      factoryId: 'F-103',
      name: '黃佳玲',
      jobTitle: '廠區主管',
      telephone: '06-505-3209',
      isCompanyEmployee: true,
    },
  ],
};

export const SECONDARY_SAMPLE_DATASET: SampleDataset = {
  factories: [
    {
      id: 'F-901',
      name: '高雄港區工廠',
      carbonBalance: 2100,
    },
    {
      id: 'F-902',
      name: '新竹潔淨實驗室',
      carbonBalance: 315,
    },
  ],
  exchanges: [
    {
      id: 'EX-JP',
      name: '日本碳市場',
      country: '日本',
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
      measurementRange: '0–10,000 ppm 二氧化碳',
      notes: '窯爐排氣管雷射分析儀。',
    },
  ],
  sensorLogs: [
    {
      id: 'LOG-901-1',
      sensorId: 'S-901',
      timestamp: '2026-12-03 08:30',
      logType: '正常',
      text: '例行清潔後已確認光學校準正常。',
    },
  ],
  anomalies: [
    {
      id: 'ANM-901',
      factoryId: 'F-901',
      sensorId: 'S-901',
      type: '光學校準漂移',
      description: '窯爐例行清潔後發現雷射路徑衰減。',
      resolutionStatus: 'unresolved',
      logIds: ['LOG-901-1'],
      handlerEmployeeIds: ['E-901'],
    },
  ],
  employees: [
    {
      id: 'E-901',
      factoryId: 'F-901',
      name: '張育誠',
      jobTitle: '工廠主管',
      telephone: '07-812-9001',
      isCompanyEmployee: true,
    },
    {
      id: 'E-902',
      factoryId: 'F-902',
      name: '蔡怡君',
      jobTitle: '實驗室營運主管',
      telephone: '03-577-2204',
      isCompanyEmployee: false,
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
    sourceLabel = '範例資料（唯讀）',
    isSampleData = true,
    delayMs = 0,
    membershipStore = defaultEmployeeMembershipStore,
  } = options;

  const factories = dataset.factories.map((item) => ({ ...item }));
  const sales = dataset.sales.map((item) => ({ ...item }));
  const sensors: SensorDetails[] = dataset.sensors.map((item) => ({ ...item }));
  const sensorLogs: SensorLogEntry[] = dataset.sensorLogs.map((item) => ({ ...item }));
  const anomalies: AnomalyRecord[] = (dataset.anomalies ?? []).map((item) => ({
    ...item,
    logIds: [...item.logIds],
    handlerEmployeeIds: [...item.handlerEmployeeIds],
  }));
  const employees: EmployeeRecord[] = dataset.employees.map((item) => ({ ...item }));

  const exchangeMap = new Map<string, ExchangeDetails>(
    dataset.exchanges.map((exchange) => [exchange.id, { ...exchange }]),
  );

  function toFactorySummary(factory: SampleFactoryRow): FactorySummary {
    const factorySales = sales.filter((sale) => sale.factoryId === factory.id);
    return {
      id: factory.id,
      name: factory.name,
      // Read carbon balance directly from the factory record without deducting sales.
      carbonBalance: factory.carbonBalance,
      latestSale: findLatestSale(factorySales),
      ...(factory.address !== undefined ? { address: factory.address } : {}),
    };
  }

  return {
    sourceLabel,
    isSampleData,

    async listFactories(): Promise<readonly FactorySummary[]> {
      await delay(delayMs);
      return factories.map(toFactorySummary);
    },

    async createFactory(input: CreateFactoryInput): Promise<FactorySummary> {
      await delay(delayMs);
      const name = input.name.trim();
      const address = input.address.trim();
      if (!name || !address) throw new Error('請輸入工廠名稱與地址。');
      if (factories.some((factory) => factory.name.toLowerCase() === name.toLowerCase())) {
        throw new Error(`工廠「${name}」已存在。`);
      }
      const sequence = factories.length + 1;
      const id = `F-${String(Date.now()).slice(-6)}${String(sequence).padStart(2, '0')}`;
      const created: SampleFactoryRow = { id, name, address, carbonBalance: 0 };
      factories.push(created);
      return toFactorySummary(created);
    },

    async getFactoryById(factoryId: string): Promise<FactorySummary | null> {
      await delay(delayMs);
      const factory = factories.find((item) => item.id === factoryId);
      return factory ? toFactorySummary(factory) : null;
    },

    async getSaleRecordsByFactory(factoryId: string): Promise<readonly SaleRecord[]> {
      await delay(delayMs);
      return sales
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
      return sensors
        .filter((sensor) => sensor.factoryId === factoryId)
        .map((sensor) => ({ ...sensor }));
    },

    async getSensorById(
      factoryId: string,
      sensorId: string,
    ): Promise<SensorDetails | null> {
      await delay(delayMs);
      const found = sensors.find(
        (sensor) => sensor.factoryId === factoryId && sensor.id === sensorId,
      );
      return found ? { ...found } : null;
    },

    async getSensorLog(
      factoryId: string,
      sensorId: string,
    ): Promise<readonly SensorLogEntry[]> {
      await delay(delayMs);
      const sensor = sensors.find(
        (item) => item.factoryId === factoryId && item.id === sensorId,
      );
      if (!sensor) {
        return [];
      }
      return sensorLogs
        .filter((entry) => entry.sensorId === sensor.id)
        .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
        .map((entry) => ({ ...entry }));
    },

    async getAnomaliesBySensor(
      factoryId: string,
      sensorId: string,
    ): Promise<readonly AnomalyRecord[]> {
      await delay(delayMs);
      const sensor = sensors.find(
        (item) => item.factoryId === factoryId && item.id === sensorId,
      );
      if (!sensor) {
        return [];
      }
      return anomalies
        .filter(
          (item) => item.factoryId === factoryId && item.sensorId === sensorId,
        )
        .map((item) => ({
          ...item,
          logIds: [...item.logIds],
          handlerEmployeeIds: [...item.handlerEmployeeIds],
        }));
    },

    async getEmployeesByFactory(factoryId: string): Promise<readonly EmployeeRecord[]> {
      await delay(delayMs);
      const seeded = employees.filter(
        (employee) => employee.factoryId === factoryId,
      );
      const added = membershipStore.getEmployeesByFactory(factoryId);
      const seen = new Set(seeded.map((item) => item.id));
      return [
        ...seeded.map((item) => ({ ...item })),
        ...added.filter((item) => !seen.has(item.id)).map((item) => ({ ...item })),
      ];
    },

    async createSensor(
      factoryId: string,
      input: CreateSensorInput,
    ): Promise<SensorDetails> {
      await delay(delayMs);
      const factory = factories.find((item) => item.id === factoryId);
      if (!factory) {
        throw new Error(`找不到工廠「${factoryId}」。`);
      }
      const id = input.id.trim();
      const manufacturer = input.manufacturer.trim();
      const model = input.model.trim();
      const measurementRange = input.measurementRange.trim();
      const notes = input.notes.trim();

      if (!id) {
        throw new Error('請輸入感測器編號。');
      }
      if (!manufacturer) {
        throw new Error('請輸入廠牌。');
      }
      if (!model) {
        throw new Error('請輸入型號。');
      }
      if (!measurementRange) {
        throw new Error('請輸入資料範圍。');
      }
      if (
        sensors.some(
          (item) =>
            item.factoryId === factoryId &&
            item.id.toLowerCase() === id.toLowerCase(),
        )
      ) {
        throw new Error(
          `感測器「${id}」已存在於工廠「${factoryId}」。`,
        );
      }

      const created: SensorDetails = {
        id,
        factoryId,
        manufacturer,
        model,
        measurementRange,
        notes,
      };
      sensors.push(created);
      return { ...created };
    },

    async updateSensor(
      factoryId: string,
      sensorId: string,
      input: UpdateSensorInput,
    ): Promise<SensorDetails> {
      await delay(delayMs);
      const index = sensors.findIndex(
        (item) => item.factoryId === factoryId && item.id === sensorId,
      );
      if (index === -1) {
        throw new Error(
          `工廠「${factoryId}」找不到感測器「${sensorId}」。`,
        );
      }

      const manufacturer = input.manufacturer.trim();
      const model = input.model.trim();
      const measurementRange = input.measurementRange.trim();
      const notes = input.notes.trim();

      if (!manufacturer) {
        throw new Error('請輸入廠牌。');
      }
      if (!model) {
        throw new Error('請輸入型號。');
      }
      if (!measurementRange) {
        throw new Error('請輸入資料範圍。');
      }

      const updated: SensorDetails = {
        ...sensors[index],
        manufacturer,
        model,
        measurementRange,
        notes,
      };
      sensors[index] = updated;
      return { ...updated };
    },

    async deleteSensor(factoryId: string, sensorId: string): Promise<void> {
      await delay(delayMs);
      const index = sensors.findIndex(
        (item) => item.factoryId === factoryId && item.id === sensorId,
      );
      if (index === -1) {
        throw new Error(
          `工廠「${factoryId}」找不到感測器「${sensorId}」。`,
        );
      }
      sensors.splice(index, 1);
    },

    async createSensorLog(
      factoryId: string,
      sensorId: string,
      input: CreateSensorLogInput,
    ): Promise<SensorLogEntry> {
      await delay(delayMs);
      const sensor = sensors.find(
        (item) => item.factoryId === factoryId && item.id === sensorId,
      );
      if (!sensor) {
        throw new Error(
          `工廠「${factoryId}」找不到感測器「${sensorId}」。`,
        );
      }

      const timestamp = input.timestamp.trim();
      const text = input.text.trim();
      if (!timestamp) {
        throw new Error('請輸入日誌時間戳。');
      }
      if (!text) {
        throw new Error('請輸入日誌內容。');
      }

      const existingCount = sensorLogs.filter(
        (item) => item.sensorId === sensor.id,
      ).length;
      const numericSuffix = sensor.id.replace(/^S-/, '');
      let seq = existingCount + 1;
      let id = `LOG-${numericSuffix}-${seq}`;
      while (sensorLogs.some((item) => item.id === id)) {
        seq += 1;
        id = `LOG-${numericSuffix}-${seq}`;
      }

      const created: SensorLogEntry = {
        id,
        sensorId: sensor.id,
        timestamp,
        text,
      };
      sensorLogs.push(created);
      return { ...created };
    },

    async updateSensorLog(
      factoryId: string,
      sensorId: string,
      logId: string,
      input: UpdateSensorLogInput,
    ): Promise<SensorLogEntry> {
      await delay(delayMs);
      const sensor = sensors.find(
        (item) => item.factoryId === factoryId && item.id === sensorId,
      );
      if (!sensor) {
        throw new Error(
          `工廠「${factoryId}」找不到感測器「${sensorId}」。`,
        );
      }
      const index = sensorLogs.findIndex(
        (item) => item.sensorId === sensor.id && item.id === logId,
      );
      if (index === -1) {
        throw new Error(
          `感測器「${sensorId}」找不到日誌「${logId}」。`,
        );
      }

      const timestamp = input.timestamp.trim();
      const text = input.text.trim();
      if (!timestamp) {
        throw new Error('請輸入日誌時間戳。');
      }
      if (!text) {
        throw new Error('請輸入日誌內容。');
      }

      const updated: SensorLogEntry = {
        ...sensorLogs[index],
        timestamp,
        text,
      };
      sensorLogs[index] = updated;
      return { ...updated };
    },

    async createAnomaly(
      factoryId: string,
      sensorId: string,
      input: CreateAnomalyInput,
    ): Promise<AnomalyRecord> {
      await delay(delayMs);
      const sensor = sensors.find(
        (item) => item.factoryId === factoryId && item.id === sensorId,
      );
      if (!sensor) {
        throw new Error(
          `工廠「${factoryId}」找不到感測器「${sensorId}」。`,
        );
      }

      const type = input.type.trim();
      const description = input.description.trim();
      if (!type) {
        throw new Error('請輸入異常類型。');
      }
      if (!description) {
        throw new Error('請輸入異常描述。');
      }

      let seq = anomalies.length + 101;
      let id = `ANM-${seq}`;
      while (anomalies.some((item) => item.id === id)) {
        seq += 1;
        id = `ANM-${seq}`;
      }

      const created: AnomalyRecord = {
        id,
        factoryId,
        sensorId,
        type,
        description,
        resolutionStatus: 'unresolved',
        logIds: [...input.logIds],
        handlerEmployeeIds: [...(input.handlerEmployeeIds ?? [])],
      };
      anomalies.push(created);
      return {
        ...created,
        logIds: [...created.logIds],
        handlerEmployeeIds: [...created.handlerEmployeeIds],
      };
    },

    async updateAnomaly(
      factoryId: string,
      sensorId: string,
      anomalyId: string,
      input: UpdateAnomalyInput,
    ): Promise<AnomalyRecord> {
      await delay(delayMs);
      const index = anomalies.findIndex(
        (item) =>
          item.factoryId === factoryId &&
          item.sensorId === sensorId &&
          item.id === anomalyId,
      );
      if (index === -1) {
        throw new Error(
          `感測器「${sensorId}」找不到異常「${anomalyId}」。`,
        );
      }

      const current = anomalies[index];
      const nextType =
        input.type !== undefined ? input.type.trim() : current.type;
      const nextDescription =
        input.description !== undefined
          ? input.description.trim()
          : current.description;

      if (!nextType) {
        throw new Error('請輸入異常類型。');
      }
      if (!nextDescription) {
        throw new Error('請輸入異常描述。');
      }

      const updated: AnomalyRecord = {
        ...current,
        type: nextType,
        description: nextDescription,
        resolutionStatus: input.resolutionStatus ?? current.resolutionStatus,
        logIds: input.logIds ? [...input.logIds] : [...current.logIds],
        handlerEmployeeIds: input.handlerEmployeeIds
          ? [...new Set(input.handlerEmployeeIds)]
          : [...current.handlerEmployeeIds],
      };
      anomalies[index] = updated;
      return {
        ...updated,
        logIds: [...updated.logIds],
        handlerEmployeeIds: [...updated.handlerEmployeeIds],
      };
    },

    async createEmployee(
      factoryId: string,
      input: CreateEmployeeInput,
    ): Promise<EmployeeRecord> {
      await delay(delayMs);
      const factory = factories.find((item) => item.id === factoryId);
      if (!factory) {
        throw new Error(`找不到工廠「${factoryId}」。`);
      }

      const name = input.name.trim();
      const jobTitle = input.jobTitle.trim();
      const telephone = input.telephone.trim();
      if (!name) {
        throw new Error('請輸入員工姓名。');
      }
      if (!jobTitle) {
        throw new Error('請輸入職稱。');
      }
      if (!telephone) {
        throw new Error('請輸入電話。');
      }

      let id = input.id?.trim() ?? '';
      if (!id) {
        let seq = employees.length + 101;
        id = `E-${seq}`;
        while (
          employees.some((item) => item.id === id) ||
          membershipStore.hasEmployee(factoryId, id)
        ) {
          seq += 1;
          id = `E-${seq}`;
        }
      } else if (
        employees.some(
          (item) => item.factoryId === factoryId && item.id === id,
        ) ||
        membershipStore.hasEmployee(factoryId, id)
      ) {
        throw new Error(
          `員工「${id}」已存在於工廠「${factoryId}」。`,
        );
      }

      const created: EmployeeRecord = {
        id,
        factoryId,
        name,
        jobTitle,
        telephone,
        isCompanyEmployee: Boolean(input.isCompanyEmployee),
      };
      employees.push(created);
      return { ...created };
    },

    async updateEmployee(
      factoryId: string,
      employeeId: string,
      input: UpdateEmployeeInput,
    ): Promise<EmployeeRecord> {
      await delay(delayMs);
      const name = input.name.trim();
      const jobTitle = input.jobTitle.trim();
      const telephone = input.telephone.trim();
      if (!name) {
        throw new Error('請輸入員工姓名。');
      }
      if (!jobTitle) {
        throw new Error('請輸入職稱。');
      }
      if (!telephone) {
        throw new Error('請輸入電話。');
      }

      const index = employees.findIndex(
        (item) => item.factoryId === factoryId && item.id === employeeId,
      );
      if (index !== -1) {
        const updated: EmployeeRecord = {
          ...employees[index],
          name,
          jobTitle,
          telephone,
          isCompanyEmployee: Boolean(input.isCompanyEmployee),
        };
        employees[index] = updated;
        if (membershipStore.hasEmployee(factoryId, employeeId)) {
          membershipStore.updateEmployee(updated);
        }
        return { ...updated };
      }

      if (membershipStore.hasEmployee(factoryId, employeeId)) {
        const updated: EmployeeRecord = {
          id: employeeId,
          factoryId,
          name,
          jobTitle,
          telephone,
          isCompanyEmployee: Boolean(input.isCompanyEmployee),
        };
        membershipStore.updateEmployee(updated);
        return { ...updated };
      }

      throw new Error(
        `工廠「${factoryId}」找不到員工「${employeeId}」。`,
      );
    },

    async deleteEmployee(
      factoryId: string,
      employeeId: string,
    ): Promise<void> {
      await delay(delayMs);
      const index = employees.findIndex(
        (item) => item.factoryId === factoryId && item.id === employeeId,
      );
      const inStore = membershipStore.hasEmployee(factoryId, employeeId);
      if (index === -1 && !inStore) {
        throw new Error(
          `工廠「${factoryId}」找不到員工「${employeeId}」。`,
        );
      }
      if (index !== -1) {
        employees.splice(index, 1);
      }
      membershipStore.removeEmployee(factoryId, employeeId);
    },
  };
}

export function createFailingQueryService(
  failureMessage = '無法讀取範例資料來源。',
  sourceLabel = '範例資料（模擬讀取失敗）',
): FactoryQueryService {
  const fail = async <T,>(): Promise<T> => {
    throw new Error(failureMessage);
  };

  return {
    sourceLabel,
    isSampleData: true,
    listFactories: () => fail(),
    createFactory: () => fail(),
    getFactoryById: () => fail(),
    getSaleRecordsByFactory: () => fail(),
    getExchangeById: () => fail(),
    getSensorsByFactory: () => fail(),
    getSensorById: () => fail(),
    getSensorLog: () => fail(),
    getAnomaliesBySensor: () => fail(),
    getEmployeesByFactory: () => fail(),
    createSensor: () => fail(),
    updateSensor: () => fail(),
    deleteSensor: () => fail(),
    createSensorLog: () => fail(),
    updateSensorLog: () => fail(),
    createAnomaly: () => fail(),
    updateAnomaly: () => fail(),
    createEmployee: () => fail(),
    updateEmployee: () => fail(),
    deleteEmployee: () => fail(),
  };
}

export const defaultSampleQueryService: FactoryQueryService = createSampleQueryService(
  DEFAULT_SAMPLE_DATASET,
);
