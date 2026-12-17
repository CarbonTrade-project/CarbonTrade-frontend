import { useState } from 'react';
import { Link } from 'react-router-dom';
import type {
  AnomalyRecord,
  AnomalyResolutionStatus,
  SensorDetails,
  UpdateAnomalyInput,
} from '../../model/types';
import { Pagination } from '../../components/Pagination';

export interface AnomalyTableRow {
  readonly anomaly: AnomalyRecord;
  readonly sensor: SensorDetails;
}

export interface FactoryAnomalyTableProps {
  readonly factoryId: string;
  readonly rows: readonly AnomalyTableRow[];
  readonly canOperate: boolean;
  readonly onUpdateAnomaly: (
    sensorId: string,
    anomaly: AnomalyRecord,
    input: UpdateAnomalyInput,
  ) => Promise<void>;
}

export function FactoryAnomalyTable({
  factoryId,
  rows,
  canOperate,
  onUpdateAnomaly,
}: FactoryAnomalyTableProps) {
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyAnomalyId, setBusyAnomalyId] = useState<string | null>(null);
  const [pendingStatus, setPendingStatus] = useState<{
    readonly row: AnomalyTableRow;
    readonly status: AnomalyResolutionStatus;
  } | null>(null);
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const currentPage = Math.min(page, Math.max(1, Math.ceil(rows.length / pageSize)));

  async function update(
    row: AnomalyTableRow,
    input: UpdateAnomalyInput,
  ): Promise<boolean> {
    setBusyAnomalyId(row.anomaly.id);
    setActionError(null);
    try {
      await onUpdateAnomaly(row.sensor.id, row.anomaly, input);
      return true;
    } catch (err) {
      setActionError(err instanceof Error ? err.message : '無法更新異常資料。');
      return false;
    } finally {
      setBusyAnomalyId(null);
    }
  }

  async function confirmStatusChange() {
    if (!pendingStatus) return;
    const saved = await update(pendingStatus.row, {
      resolutionStatus: pendingStatus.status,
    });
    if (saved) setPendingStatus(null);
  }

  return (
    <section className="anomaly-section" aria-labelledby="anomaly-heading">
      <div className="section-subheader">
        <h2 id="anomaly-heading" className="section-title">異常紀錄</h2>
        <p className="meta-label">共 {rows.length} 筆</p>
      </div>
      {actionError ? <p className="inline-error" role="alert">{actionError}</p> : null}
      {rows.length === 0 ? (
        <p className="state-description">目前沒有異常紀錄。</p>
      ) : (
        <div className="table-wrap">
          <table className="data-table" aria-label="工廠異常紀錄">
            <thead>
              <tr>
                <th scope="col">異常編號</th>
                <th scope="col">感測器</th>
                <th scope="col">異常類型</th>
                <th scope="col">異常描述</th>
                <th scope="col">處理情況</th>
                <th scope="col">最後修改者</th>
                <th scope="col">關聯日誌</th>
              </tr>
            </thead>
            <tbody>
              {rows.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((row) => {
                const { anomaly, sensor } = row;
                const isBusy = busyAnomalyId === anomaly.id;
                const logsHref = `/factories/${encodeURIComponent(factoryId)}/sensors/${encodeURIComponent(sensor.id)}/log`;
                const sensorHref = `/factories/${encodeURIComponent(factoryId)}/sensors/${encodeURIComponent(sensor.id)}`;
                return (
                  <tr key={anomaly.id} data-testid={`anomaly-row-${anomaly.id}`}>
                    <td className="numeric">{anomaly.id}</td>
                    <td><Link to={sensorHref}>{sensor.id}</Link></td>
                    <td><div className="anomaly-type">{anomaly.type}</div></td>
                    <td><div className="anomaly-description">{anomaly.description}</div></td>
                    <td>
                      {canOperate ? (
                        <select
                          className={`handling-status-select ${anomaly.resolutionStatus === 'resolved' ? 'handling-status-select--handled' : 'handling-status-select--pending'}`}
                          aria-label={`異常 ${anomaly.id} 的處理情況`}
                          value={anomaly.resolutionStatus === 'resolved' ? '1' : '0'}
                          disabled={isBusy}
                          onChange={(event) => {
                            const resolutionStatus: AnomalyResolutionStatus = event.target.value === '1' ? 'resolved' : 'unresolved';
                            setActionError(null);
                            setPendingStatus({ row, status: resolutionStatus });
                          }}
                        >
                          <option value="0">未處理</option>
                          <option value="1">已處理</option>
                        </select>
                      ) : (
                        <span className={`status-badge status-anomaly-${anomaly.resolutionStatus}`}>
                          {anomaly.resolutionStatus === 'resolved' ? '1｜已處理' : '0｜未處理'}
                        </span>
                      )}
                    </td>
                    <td>{anomaly.updatedBy ?? '—'}</td>
                    <td>
                      {anomaly.logIds.length > 0 ? (
                        <div className="anomaly-log-links">
                          {anomaly.logIds.map((logId) => (
                            <Link
                              key={logId}
                              to={logsHref}
                              state={{ openLogId: logId }}
                            >
                              {logId}
                            </Link>
                          ))}
                        </div>
                      ) : <span>—</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <Pagination currentPage={currentPage} pageSize={pageSize} totalItems={rows.length} onPageChange={setPage} />
        </div>
      )}
      {pendingStatus ? (
        <div className="modal-backdrop" role="presentation">
          <section
            className="modal-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-anomaly-status-heading"
          >
            <h3 id="confirm-anomaly-status-heading" className="section-heading">
              確認更新處理情況
            </h3>
            <p>
              要將異常 {pendingStatus.row.anomaly.id} 設為
              {pendingStatus.status === 'resolved' ? '已處理' : '未處理'}嗎？
            </p>
            <div className="form-actions">
              <button
                type="button"
                className="primary-button"
                disabled={busyAnomalyId === pendingStatus.row.anomaly.id}
                onClick={() => void confirmStatusChange()}
              >
                {busyAnomalyId === pendingStatus.row.anomaly.id ? '更新中…' : '確認'}
              </button>
              <button
                type="button"
                className="secondary-button"
                disabled={busyAnomalyId === pendingStatus.row.anomaly.id}
                onClick={() => setPendingStatus(null)}
              >取消</button>
            </div>
          </section>
        </div>
      ) : null}
    </section>
  );
}
