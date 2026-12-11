import {
  formatPaymentStatus,
  formatQuantity,
  formatUnitPrice,
} from '../../controller/formatters';
import { toHashPath } from '../../controller/navigation';
import type { SaleRecord } from '../../model/types';

export interface SaleRecordsTableProps {
  readonly factoryId: string;
  readonly records: readonly SaleRecord[];
  readonly onOpenExchange: (exchangeId: string) => void;
}

export function SaleRecordsTable({
  factoryId,
  records,
  onOpenExchange,
}: SaleRecordsTableProps) {
  return (
    <div className="table-wrap">
      <table className="data-table" aria-label="Sale records">
        <thead>
          <tr>
            <th scope="col">Transaction time</th>
            <th scope="col">Exchange</th>
            <th scope="col" className="col-numeric">
              Quantity sold
            </th>
            <th scope="col" className="col-numeric">
              Unit price
            </th>
            <th scope="col">Currency</th>
            <th scope="col">Payment status</th>
          </tr>
        </thead>
        <tbody>
          {records.map((record) => {
            const exchangeHref = toHashPath({
              page: 'exchange-details',
              factoryId,
              exchangeId: record.exchangeId,
            });
            return (
              <tr key={record.id} data-testid={`sale-row-${record.id}`}>
                <td className="numeric">{record.transactionTime}</td>
                <td>
                  <a
                    href={exchangeHref}
                    className="table-link"
                    onClick={(event) => {
                      event.preventDefault();
                      onOpenExchange(record.exchangeId);
                    }}
                  >
                    {record.exchangeName}
                  </a>
                </td>
                <td className="col-numeric numeric">
                  {formatQuantity(record.quantitySold)}
                </td>
                <td className="col-numeric numeric">
                  {formatUnitPrice(record.unitPrice, record.currency)}
                </td>
                <td className="numeric">{record.currency}</td>
                <td>
                  <span className={`status-text status-${record.paymentStatus}`}>
                    {formatPaymentStatus(record.paymentStatus)}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
