import {
  defaultEmployeeMembershipStore,
  type EmployeeMembershipStore,
} from './membershipStore';
import type { FactoryQueryService } from './queryInterface';
import { DEFAULT_SAMPLE_DATASET } from '../mocks/mockDatasets';
import type { SampleDataset, SampleFactoryRow, SampleSaleRow } from '../mocks/mockDatasets';
export { DEFAULT_SAMPLE_DATASET, PAGINATION_SAMPLE_DATASET, SECONDARY_SAMPLE_DATASET } from '../mocks/mockDatasets';
export type { SampleDataset, SampleFactoryRow, SampleSaleRow } from '../mocks/mockDatasets';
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
  SaleRecord,
  SensorDetails,
  SensorLogEntry,
  UpdateAnomalyInput,
  UpdateEmployeeInput,
  UpdateSensorInput,
  UpdateSensorLogInput,
} from './types';

export interface SampleQueryServiceOptions {
  readonly sourceLabel?: string;
  readonly isSampleData?: boolean;
  readonly delayMs?: number;
  readonly membershipStore?: EmployeeMembershipStore;
}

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
