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
      <table className="data-table" aria-label="交易紀錄">
        <thead>
          <tr>
            <th scope="col">交易時間</th>
            <th scope="col">交易所</th>
            <th scope="col" className="col-numeric">
              交易數量
            </th>
            <th scope="col" className="col-numeric">
              交易單價
            </th>
            <th scope="col">幣別</th>
            <th scope="col">收款狀態</th>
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
