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
  readonly address?: string;
  readonly purpose?: string;
}

export interface CreateFactoryRequestDto {
  readonly factory_id: string;
  readonly name: string;
  readonly address: string;
  readonly purpose: string;
  readonly carbon_balance: number;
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
  readonly manufacturer_model: string;
  readonly measurement_range: string;
  readonly notes: string;
}

export interface SensorLogEntryDto {
  readonly log_id: string;
  readonly sensor_id: string;
  readonly timestamp: string;
  readonly log_type?: string;
  readonly text: string;
}

export interface AnomalyRecordDto {
  readonly anomaly_id: string;
  readonly factory_id: string;
  readonly sensor_id: string;
  readonly type: string;
  readonly description: string;
  readonly handling_status: 0 | 1;
  readonly log_ids?: readonly string[];
  readonly handler_employee_ids?: readonly string[];
  readonly updated_by?: string;
}

export interface CreateSensorRequestDto {
  readonly sensor_id: string;
  readonly manufacturer_model: string;
  readonly measurement_range: string;
  readonly notes: string;
}

export interface UpdateSensorRequestDto {
  readonly manufacturer_model: string;
  readonly measurement_range: string;
  readonly notes: string;
}

export interface CreateSensorLogRequestDto {
  readonly timestamp: string;
  readonly text: string;
}

export interface UpdateSensorLogRequestDto {
  readonly timestamp: string;
  readonly text: string;
}

export interface CreateAnomalyRequestDto {
  readonly type: string;
  readonly description: string;
  readonly log_ids: readonly string[];
  readonly handler_employee_ids?: readonly string[];
}

export interface UpdateAnomalyRequestDto {
  readonly type?: string;
  readonly description?: string;
  readonly handling_status?: 0 | 1;
  readonly log_ids?: readonly string[];
  readonly handler_employee_ids?: readonly string[];
  readonly updated_by?: string;
}

export interface CreateEmployeeRequestDto {
  readonly employee_id?: string;
  readonly name: string;
  readonly job_title: string;
  readonly telephone: string;
}

export interface UpdateEmployeeRequestDto {
  readonly name: string;
  readonly job_title: string;
  readonly telephone: string;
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
    ...(dto.address !== undefined ? { address: dto.address } : {}),
    ...(dto.purpose !== undefined ? { purpose: dto.purpose } : {}),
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
    manufacturer_model: dto.manufacturer_model,
    measurementRange: dto.measurement_range,
    notes: dto.notes,
  };
}

export function mapSensorLogEntryDto(dto: SensorLogEntryDto): SensorLogEntry {
  return {
    id: dto.log_id,
    sensorId: dto.sensor_id,
    timestamp: dto.timestamp,
    logType: dto.log_type,
    text: dto.text,
  };
}

export function mapAnomalyRecordDto(dto: AnomalyRecordDto): AnomalyRecord {
  return {
    id: dto.anomaly_id,
    factoryId: dto.factory_id,
    sensorId: dto.sensor_id,
    type: dto.type,
    description: dto.description,
    resolutionStatus: dto.handling_status === 1 ? 'resolved' : 'unresolved',
    logIds: [...(dto.log_ids ?? [])],
    handlerEmployeeIds: [...(dto.handler_employee_ids ?? [])],
    ...(dto.updated_by !== undefined ? { updatedBy: dto.updated_by } : {}),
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
    ...(model.address !== undefined ? { address: model.address } : {}),
    ...(model.purpose !== undefined ? { purpose: model.purpose } : {}),
  };
}

export function toCreateFactoryRequestDto(input: CreateFactoryInput): CreateFactoryRequestDto {
  return {
    factory_id: input.id.trim(),
    name: input.name.trim(),
    address: input.address.trim(),
    purpose: input.purpose.trim(),
    carbon_balance: input.carbonBalance,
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
    manufacturer_model: model.manufacturer_model,
    measurement_range: model.measurementRange,
    notes: model.notes,
  };
}

export function toSensorLogEntryDto(model: SensorLogEntry): SensorLogEntryDto {
  return {
    log_id: model.id,
    sensor_id: model.sensorId,
    timestamp: model.timestamp,
    ...(model.logType !== undefined ? { log_type: model.logType } : {}),
    text: model.text,
  };
}

export function toAnomalyRecordDto(model: AnomalyRecord): AnomalyRecordDto {
  return {
    anomaly_id: model.id,
    factory_id: model.factoryId,
    sensor_id: model.sensorId,
    type: model.type,
    description: model.description,
    handling_status: model.resolutionStatus === 'resolved' ? 1 : 0,
    log_ids: [...model.logIds],
    handler_employee_ids: [...model.handlerEmployeeIds],
    ...(model.updatedBy !== undefined ? { updated_by: model.updatedBy } : {}),
  };
}

export function toCreateSensorRequestDto(
  input: CreateSensorInput,
): CreateSensorRequestDto {
  return {
    sensor_id: input.id,
    manufacturer_model: input.manufacturer_model,
    measurement_range: input.measurementRange,
    notes: input.notes,
  };
}

export function toUpdateSensorRequestDto(
  input: UpdateSensorInput,
): UpdateSensorRequestDto {
  return {
    manufacturer_model: input.manufacturer_model,
    measurement_range: input.measurementRange,
    notes: input.notes,
  };
}

export function toCreateSensorLogRequestDto(
  input: CreateSensorLogInput,
): CreateSensorLogRequestDto {
  return {
    timestamp: input.timestamp,
    text: input.text,
  };
}

export function toUpdateSensorLogRequestDto(
  input: UpdateSensorLogInput,
): UpdateSensorLogRequestDto {
  return {
    timestamp: input.timestamp,
    text: input.text,
  };
}

export function toCreateAnomalyRequestDto(
  input: CreateAnomalyInput,
): CreateAnomalyRequestDto {
  return {
    type: input.type,
    description: input.description,
    log_ids: [...input.logIds],
    ...(input.handlerEmployeeIds
      ? { handler_employee_ids: [...input.handlerEmployeeIds] }
      : {}),
  };
}

export function toUpdateAnomalyRequestDto(
  input: UpdateAnomalyInput,
): UpdateAnomalyRequestDto {
  return {
    ...(input.type !== undefined ? { type: input.type } : {}),
    ...(input.description !== undefined
      ? { description: input.description }
      : {}),
    ...(input.resolutionStatus !== undefined
      ? { handling_status: input.resolutionStatus === 'resolved' ? 1 : 0 }
      : {}),
    ...(input.logIds !== undefined ? { log_ids: [...input.logIds] } : {}),
    ...(input.handlerEmployeeIds !== undefined
      ? { handler_employee_ids: [...input.handlerEmployeeIds] }
      : {}),
    ...(input.updatedBy !== undefined ? { updated_by: input.updatedBy } : {}),
  };
}

export function toCreateEmployeeRequestDto(
  input: CreateEmployeeInput,
): CreateEmployeeRequestDto {
  return {
    ...(input.id !== undefined ? { employee_id: input.id } : {}),
    name: input.name,
    job_title: input.jobTitle,
    telephone: input.telephone,
  };
}

export function toUpdateEmployeeRequestDto(
  input: UpdateEmployeeInput,
): UpdateEmployeeRequestDto {
  return {
    name: input.name,
    job_title: input.jobTitle,
    telephone: input.telephone,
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
