export type PaymentStatus = 'pending' | 'received';

export interface LatestSaleSummary {
  readonly transactionTime: string;
  readonly quantitySold: number;
}

export interface FactorySummary {
  readonly id: string;
  readonly name: string;
  /** Remaining carbon allowance read directly from the factory record. */
  readonly carbonBalance: number;
  readonly latestSale: LatestSaleSummary | null;
  readonly address?: string;
  readonly purpose?: string;
}

export interface CreateFactoryInput {
  readonly id: string;
  readonly name: string;
  readonly address: string;
  readonly purpose: string;
  readonly carbonBalance: number;
}

export interface UpdateFactoryInput {
  readonly name?: string;
  readonly address?: string;
  readonly purpose?: string;
  readonly carbonBalance?: number;
}

export interface SaleRecord {
  readonly id: string;
  readonly factoryId: string;
  readonly transactionTime: string;
  readonly quantitySold: number;
  readonly unitPrice: number;
  readonly currency: string;
  readonly paymentStatus: PaymentStatus;
  readonly exchangeId: string;
  readonly exchangeName: string;
}

export interface ExchangeDetails {
  readonly id: string;
  readonly name: string;
  readonly country: string;
  readonly currency: string;
}

export interface SensorDetails {
  readonly id: string;
  readonly factoryId: string;
  readonly manufacturer_model: string;
  readonly measurementRange: string;
  readonly notes: string;
}

export interface SensorLogEntry {
  readonly id: string;
  readonly sensorId: string;
  readonly timestamp: string;
  readonly logType?: string;
  readonly text: string;
}

export type AnomalyResolutionStatus = 'unresolved' | 'in-progress' | 'resolved';

export interface AnomalyRecord {
  readonly id: string;
  readonly factoryId: string;
  readonly sensorId: string;
  readonly type: string;
  readonly description: string;
  readonly resolutionStatus: AnomalyResolutionStatus;
  readonly logIds: readonly string[];
  readonly handlerEmployeeIds: readonly string[];
  readonly updatedBy?: string;
}

export interface EmployeeRecord {
  readonly id: string;
  readonly factoryId: string;
  readonly name: string;
  readonly jobTitle: string;
  readonly telephone: string;
}

export interface CreateSensorInput {
  readonly id: string;
  readonly manufacturer_model: string;
  readonly measurementRange: string;
  readonly notes: string;
}

export interface UpdateSensorInput {
  readonly manufacturer_model: string;
  readonly measurementRange: string;
  readonly notes: string;
}

export interface CreateSensorLogInput {
  readonly timestamp: string;
  readonly text: string;
}

export interface UpdateSensorLogInput {
  readonly timestamp: string;
  readonly text: string;
}

export interface CreateAnomalyInput {
  readonly type: string;
  readonly description: string;
  readonly logIds: readonly string[];
  readonly handlerEmployeeIds?: readonly string[];
}

export interface UpdateAnomalyInput {
  readonly type?: string;
  readonly description?: string;
  readonly resolutionStatus?: AnomalyResolutionStatus;
  readonly logIds?: readonly string[];
  readonly handlerEmployeeIds?: readonly string[];
  readonly updatedBy?: string;
}

export interface CreateEmployeeInput {
  readonly id?: string;
  readonly name: string;
  readonly jobTitle: string;
  readonly telephone: string;
}

export interface UpdateEmployeeInput {
  readonly name: string;
  readonly jobTitle: string;
  readonly telephone: string;
}

export type QueryState<T> =
  | { readonly status: 'loading' }
  | { readonly status: 'ready'; readonly data: T }
  | { readonly status: 'empty' }
  | { readonly status: 'not-found'; readonly message: string }
  | { readonly status: 'error'; readonly message: string };
