import type {
  EmployeeRecord,
  ExchangeDetails,
  FactorySummary,
  SaleRecord,
  SensorDetails,
  SensorLogEntry,
} from './types';

/**
 * Read-only asynchronous query interface for factory carbon trading data.
 * Pages consume data exclusively through this interface so that sample data
 * sources and future HTTP API implementations can be swapped without changing pages.
 */
export interface FactoryQueryService {
  readonly sourceLabel: string;
  readonly isSampleData: boolean;

  listFactories(): Promise<readonly FactorySummary[]>;
  getFactoryById(factoryId: string): Promise<FactorySummary | null>;
  getSaleRecordsByFactory(factoryId: string): Promise<readonly SaleRecord[]>;
  getExchangeById(exchangeId: string): Promise<ExchangeDetails | null>;
  getSensorsByFactory(factoryId: string): Promise<readonly SensorDetails[]>;
  getSensorById(factoryId: string, sensorId: string): Promise<SensorDetails | null>;
  getSensorLog(factoryId: string, sensorId: string): Promise<readonly SensorLogEntry[]>;
  getEmployeesByFactory(factoryId: string): Promise<readonly EmployeeRecord[]>;
}
