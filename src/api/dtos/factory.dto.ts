import type {
  CreateFactoryInput,
  FactorySummary,
  UpdateFactoryInput,
} from '../../model/types';

export interface FactorySummaryDto {
  readonly factory_id: string;
  readonly name: string;
  readonly carbon_balance: number;
  readonly latest_sale: {
    readonly transaction_time: string;
    readonly quantity_sold: number;
  } | null;
  readonly address?: string;
  readonly purpose?: string;
}

export const FactoryCodec = {
  fromApi: (dto: FactorySummaryDto): FactorySummary => ({
    id: dto.factory_id,
    name: dto.name,
    carbonBalance: dto.carbon_balance,
    latestSale: dto.latest_sale
      ? {
          transactionTime: dto.latest_sale.transaction_time,
          quantitySold: dto.latest_sale.quantity_sold,
        }
      : null,
    ...(dto.address !== undefined ? { address: dto.address } : {}),
    ...(dto.purpose !== undefined ? { purpose: dto.purpose } : {}),
  }),

  toCreate: (input: CreateFactoryInput) => ({
    factory_id: input.id.trim(),
    name: input.name.trim(),
    address: input.address.trim(),
    purpose: input.purpose.trim(),
    carbon_balance: input.carbonBalance,
  }),

  toUpdate: (input: UpdateFactoryInput) => ({
    ...(input.name !== undefined ? { name: input.name.trim() } : {}),
    ...(input.address !== undefined ? { address: input.address.trim() } : {}),
    ...(input.purpose !== undefined ? { purpose: input.purpose.trim() } : {}),
    ...(input.carbonBalance !== undefined ? { carbon_balance: input.carbonBalance } : {}),
  }),
};
