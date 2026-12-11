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
  SaleRecord,
  SensorDetails,
  SensorLogEntry,
  UpdateAnomalyInput,
  UpdateEmployeeInput,
  UpdateSensorInput,
  UpdateSensorLogInput,
} from './types';

/**
 * Asynchronous query and mutation interface for factory carbon trading data.
 * Pages consume and mutate data exclusively through this interface so that
 * sample/mock data sources and live HTTP API implementations can be swapped
 * without changing pages.
 */
export interface FactoryQueryService {
  readonly sourceLabel: string;
  readonly isSampleData: boolean;

  listFactories(): Promise<readonly FactorySummary[]>;
  createFactory(input: CreateFactoryInput): Promise<FactorySummary>;
  getFactoryById(factoryId: string): Promise<FactorySummary | null>;
  getSaleRecordsByFactory(factoryId: string): Promise<readonly SaleRecord[]>;
  getExchangeById(exchangeId: string): Promise<ExchangeDetails | null>;
  getSensorsByFactory(factoryId: string): Promise<readonly SensorDetails[]>;
  getSensorById(factoryId: string, sensorId: string): Promise<SensorDetails | null>;
  getSensorLog(factoryId: string, sensorId: string): Promise<readonly SensorLogEntry[]>;
  getAnomaliesBySensor(
    factoryId: string,
    sensorId: string,
  ): Promise<readonly AnomalyRecord[]>;
  getEmployeesByFactory(factoryId: string): Promise<readonly EmployeeRecord[]>;

  createSensor(
    factoryId: string,
    input: CreateSensorInput,
  ): Promise<SensorDetails>;
  updateSensor(
    factoryId: string,
    sensorId: string,
    input: UpdateSensorInput,
  ): Promise<SensorDetails>;
  deleteSensor(factoryId: string, sensorId: string): Promise<void>;

  createSensorLog(
    factoryId: string,
    sensorId: string,
    input: CreateSensorLogInput,
  ): Promise<SensorLogEntry>;
  updateSensorLog(
    factoryId: string,
    sensorId: string,
    logId: string,
    input: UpdateSensorLogInput,
  ): Promise<SensorLogEntry>;

  createAnomaly(
    factoryId: string,
    sensorId: string,
    input: CreateAnomalyInput,
  ): Promise<AnomalyRecord>;
  updateAnomaly(
    factoryId: string,
    sensorId: string,
    anomalyId: string,
    input: UpdateAnomalyInput,
  ): Promise<AnomalyRecord>;

  createEmployee(
    factoryId: string,
    input: CreateEmployeeInput,
  ): Promise<EmployeeRecord>;
  updateEmployee(
    factoryId: string,
    employeeId: string,
    input: UpdateEmployeeInput,
  ): Promise<EmployeeRecord>;
  deleteEmployee(factoryId: string, employeeId: string): Promise<void>;
}
