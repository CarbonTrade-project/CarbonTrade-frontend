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
  readonly manufacturer: string;
  readonly model: string;
  readonly measurementRange: string;
  readonly notes: string;
}

export interface SensorLogEntry {
  readonly id: string;
  readonly sensorId: string;
  readonly timestamp: string;
  readonly text: string;
}

export interface EmployeeRecord {
  readonly id: string;
  readonly factoryId: string;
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
