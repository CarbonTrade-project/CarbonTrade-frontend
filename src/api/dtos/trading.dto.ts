import type { ExchangeDetails, PaymentStatus, SaleRecord } from '../../model/types';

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

export const SaleCodec = {
  fromApi: (dto: SaleRecordDto): SaleRecord => ({
    id: dto.sale_id,
    factoryId: dto.factory_id,
    transactionTime: dto.transaction_time,
    quantitySold: dto.quantity_sold,
    unitPrice: dto.unit_price,
    currency: dto.currency,
    paymentStatus: dto.payment_status,
    exchangeId: dto.exchange_id,
    exchangeName: dto.exchange_name,
  }),
};

export interface ExchangeDetailsDto {
  readonly exchange_id: string;
  readonly name: string;
  readonly country: string;
  readonly currency: string;
}

export const ExchangeCodec = {
  fromApi: (dto: ExchangeDetailsDto): ExchangeDetails => ({
    id: dto.exchange_id,
    name: dto.name,
    country: dto.country,
    currency: dto.currency,
  }),
};
