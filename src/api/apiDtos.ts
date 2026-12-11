import type {
  EmployeeRecord,
  ExchangeDetails,
  FactorySummary,
  LatestSaleSummary,
  PaymentStatus,
  SaleRecord,
  SensorDetails,
  SensorLogEntry,
} from '../model/types';

export interface ListResponseDto<T> {
  readonly items: readonly T[];
}

export interface LatestSaleSummaryDto {
  readonly transaction_time: string;
  readonly quantity_sold: number;
}

export interface FactorySummaryDto {
  readonly factory_id: string;
  readonly name: string;
  readonly carbon_balance: number;
  readonly latest_sale: LatestSaleSummaryDto | null;
}

export interface SaleRecordDto {
  readonly sale_id: string;
  readonly factory_id: string;
  readonly transaction_time: string;
  readonly quantity_sold: number;
  readonly unit_price: number;
  readonly currency: string;
  readonly payment_status: PaymentStatus;
  readonly exchange_id: string;
  readonly exchange_name: string;
}

export interface ExchangeDetailsDto {
  readonly exchange_id: string;
  readonly name: string;
  readonly country: string;
  readonly currency: string;
}

export interface SensorDetailsDto {
  readonly sensor_id: string;
  readonly factory_id: string;
  readonly manufacturer: string;
  readonly model: string;
  readonly measurement_range: string;
  readonly notes: string;
}

export interface SensorLogEntryDto {
  readonly log_id: string;
  readonly sensor_id: string;
  readonly timestamp: string;
  readonly text: string;
}

export interface EmployeeRecordDto {
  readonly employee_id: string;
  readonly factory_id: string;
  readonly name: string;
  readonly job_title: string;
  readonly telephone: string;
}

export function mapLatestSaleSummaryDto(
  dto: LatestSaleSummaryDto | null,
): LatestSaleSummary | null {
  if (!dto) {
    return null;
  }
  return {
    transactionTime: dto.transaction_time,
    quantitySold: dto.quantity_sold,
  };
}

export function mapFactorySummaryDto(dto: FactorySummaryDto): FactorySummary {
  return {
    id: dto.factory_id,
    name: dto.name,
    carbonBalance: dto.carbon_balance,
    latestSale: mapLatestSaleSummaryDto(dto.latest_sale),
  };
}

export function mapSaleRecordDto(dto: SaleRecordDto): SaleRecord {
  return {
    id: dto.sale_id,
    factoryId: dto.factory_id,
    transactionTime: dto.transaction_time,
    quantitySold: dto.quantity_sold,
    unitPrice: dto.unit_price,
    currency: dto.currency,
    paymentStatus: dto.payment_status,
    exchangeId: dto.exchange_id,
    exchangeName: dto.exchange_name,
  };
}

export function mapExchangeDetailsDto(dto: ExchangeDetailsDto): ExchangeDetails {
  return {
    id: dto.exchange_id,
    name: dto.name,
    country: dto.country,
    currency: dto.currency,
  };
}

export function mapSensorDetailsDto(dto: SensorDetailsDto): SensorDetails {
  return {
    id: dto.sensor_id,
    factoryId: dto.factory_id,
    manufacturer: dto.manufacturer,
    model: dto.model,
    measurementRange: dto.measurement_range,
    notes: dto.notes,
  };
}

export function mapSensorLogEntryDto(dto: SensorLogEntryDto): SensorLogEntry {
  return {
    id: dto.log_id,
    sensorId: dto.sensor_id,
    timestamp: dto.timestamp,
    text: dto.text,
  };
}

export function mapEmployeeRecordDto(dto: EmployeeRecordDto): EmployeeRecord {
  return {
    id: dto.employee_id,
    factoryId: dto.factory_id,
    name: dto.name,
    jobTitle: dto.job_title,
    telephone: dto.telephone,
  };
}

export function toFactorySummaryDto(model: FactorySummary): FactorySummaryDto {
  return {
    factory_id: model.id,
    name: model.name,
    carbon_balance: model.carbonBalance,
    latest_sale: model.latestSale
      ? {
          transaction_time: model.latestSale.transactionTime,
          quantity_sold: model.latestSale.quantitySold,
        }
      : null,
  };
}

export function toSaleRecordDto(model: SaleRecord): SaleRecordDto {
  return {
    sale_id: model.id,
    factory_id: model.factoryId,
    transaction_time: model.transactionTime,
    quantity_sold: model.quantitySold,
    unit_price: model.unitPrice,
    currency: model.currency,
    payment_status: model.paymentStatus,
    exchange_id: model.exchangeId,
    exchange_name: model.exchangeName,
  };
}

export function toExchangeDetailsDto(model: ExchangeDetails): ExchangeDetailsDto {
  return {
    exchange_id: model.id,
    name: model.name,
    country: model.country,
    currency: model.currency,
  };
}

export function toSensorDetailsDto(model: SensorDetails): SensorDetailsDto {
  return {
    sensor_id: model.id,
    factory_id: model.factoryId,
    manufacturer: model.manufacturer,
    model: model.model,
    measurement_range: model.measurementRange,
    notes: model.notes,
  };
}

export function toSensorLogEntryDto(model: SensorLogEntry): SensorLogEntryDto {
  return {
    log_id: model.id,
    sensor_id: model.sensorId,
    timestamp: model.timestamp,
    text: model.text,
  };
}

export function toEmployeeRecordDto(model: EmployeeRecord): EmployeeRecordDto {
  return {
    employee_id: model.id,
    factory_id: model.factoryId,
    name: model.name,
    job_title: model.jobTitle,
    telephone: model.telephone,
  };
}
