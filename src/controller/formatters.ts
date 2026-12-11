import type { PaymentStatus } from '../model/types';

const numberFormatter = new Intl.NumberFormat('zh-TW', {
  maximumFractionDigits: 2,
});

const priceFormatter = new Intl.NumberFormat('zh-TW', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

/**
 * Formats carbon allowance and sale quantities using the sample label "unit"
 * without performing unit conversion.
 */
export function formatQuantity(value: number): string {
  return `${formatNumber(value)} 單位`;
}

export function formatUnitPrice(price: number, currency: string): string {
  return `${priceFormatter.format(price)} ${currency}`;
}

export function formatSaleDate(transactionTime: string): string {
  const spaceIndex = transactionTime.indexOf(' ');
  if (spaceIndex > 0) {
    return transactionTime.slice(0, spaceIndex);
  }
  const tIndex = transactionTime.indexOf('T');
  if (tIndex > 0) {
    return transactionTime.slice(0, tIndex);
  }
  return transactionTime;
}

export function formatPaymentStatus(status: PaymentStatus): string {
  return status === 'received' ? '已收款' : '待收款';
}
