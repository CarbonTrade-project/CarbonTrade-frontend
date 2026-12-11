import { useState } from 'react';
import type {
  AnomalyRecord,
  AnomalyResolutionStatus,
} from '../../model/types';
import { Pagination } from '../../components/Pagination';

export interface AnomalyPanelProps {
  readonly anomalies: readonly AnomalyRecord[];
  readonly canOperate: boolean;
  readonly onConfirmResolution: (
    anomaly: AnomalyRecord,
    resolutionStatus: AnomalyResolutionStatus,
  ) => Promise<void>;
}

export function AnomalyPanel({
  anomalies,
  canOperate,
  onConfirmResolution,
}: AnomalyPanelProps) {
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyAnomalyId, setBusyAnomalyId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const currentPage = Math.min(page, Math.max(1, Math.ceil(anomalies.length / pageSize)));

  async function handleStatusChange(
    anomaly: AnomalyRecord,
    nextStatus: AnomalyResolutionStatus,
  ) {
    setBusyAnomalyId(anomaly.id);
    setActionError(null);
    try {
      await onConfirmResolution(anomaly, nextStatus);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : '無法更新異常處理情況。',
      );
    } finally {
      setBusyAnomalyId(null);
    }
  }

  return (
    <section className="anomaly-section" aria-labelledby="anomaly-heading">
      <div className="section-subheader">
        <h2 id="anomaly-heading" className="section-title">
          日誌異常
        </h2>
        <p className="meta-label">
          共 {anomalies.length} 筆
        </p>
      </div>

      {actionError ? (
        <p className="inline-error" role="alert">
          {actionError}
        </p>
      ) : null}

      {anomalies.length === 0 ? (
        <p className="state-description">
          此感測器目前沒有異常紀錄。
        </p>
      ) : (
        <div className="table-wrap">
          <table className="data-table" aria-label="感測器異常紀錄">
            <thead>
              <tr>
                <th scope="col" className="col-id">
                  異常編號
                </th>
                <th scope="col">異常類型</th>
                <th scope="col">異常描述</th>
                <th scope="col">處理情況</th>
              </tr>
            </thead>
            <tbody>
              {anomalies.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((anomaly) => {
                const isBusy = busyAnomalyId === anomaly.id;
                return (
                  <tr
                    key={anomaly.id}
                    data-testid={`anomaly-row-${anomaly.id}`}
                  >
                    <td className="numeric col-id">{anomaly.id}</td>
                    <td>
                      <div className="anomaly-type">{anomaly.type}</div>
                    </td>
                    <td>
                      <div className="anomaly-description">
                        {anomaly.description}
                      </div>
                    </td>
                    <td>
                      {canOperate ? (
                        <select
                          className={`handling-status-select ${anomaly.resolutionStatus === 'resolved' ? 'handling-status-select--handled' : 'handling-status-select--pending'}`}
                          aria-label={`異常 ${anomaly.id} 的處理情況`}
                          value={
                            anomaly.resolutionStatus === 'resolved' ? '1' : '0'
                          }
                          disabled={isBusy}
                          onChange={(e) =>
                            void handleStatusChange(
                              anomaly,
                              e.target.value === '1' ? 'resolved' : 'unresolved',
                            )
                          }
                        >
                          <option value="0">未處理</option>
                          <option value="1">已處理</option>
                        </select>
                      ) : (
                        <span
                          className={`status-badge status-anomaly-${anomaly.resolutionStatus}`}
                        >
                          {anomaly.resolutionStatus === 'resolved'
                            ? '1｜已處理'
                            : '0｜未處理'}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <Pagination currentPage={currentPage} pageSize={pageSize} totalItems={anomalies.length} onPageChange={setPage} />
        </div>
      )}
    </section>
  );
}
