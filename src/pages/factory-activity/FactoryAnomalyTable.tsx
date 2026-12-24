import { useState } from 'react';
import type {
  AnomalyRecord,
  AnomalyResolutionStatus,
  SensorDetails,
  UpdateAnomalyInput,
} from '../../model/types';
import { Pagination } from '../../components/Pagination';
import { SensorLogDetailModal } from '../sensor-log/SensorLogDetailModal';

export interface AnomalyTableRow {
  readonly anomaly: AnomalyRecord;
  readonly sensor: SensorDetails;
}

export interface FactoryAnomalyTableProps {
  readonly rows: readonly AnomalyTableRow[];
  readonly canOperate: boolean;
  readonly onSelectSensor: (sensor: SensorDetails) => void;
  readonly onSelectLog?: (sensor: SensorDetails, logId: string) => void;
  readonly onUpdateAnomaly: (
    sensorId: string,
    anomaly: AnomalyRecord,
    input: UpdateAnomalyInput,
  ) => Promise<void>;
}

function getRowKey(row: AnomalyTableRow): string {
  return `${row.sensor.id}:${row.anomaly.id}`;
}

export function FactoryAnomalyTable({
  rows,
  canOperate,
  onSelectSensor,
  onUpdateAnomaly,
}: FactoryAnomalyTableProps) {
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyRowKey, setBusyRowKey] = useState<string | null>(null);
  const [pendingStatus, setPendingStatus] = useState<{
    readonly row: AnomalyTableRow;
    readonly status: AnomalyResolutionStatus;
  } | null>(null);
  const [activeLog, setActiveLog] = useState<{
    readonly factoryId: string;
    readonly sensor: SensorDetails;
    readonly logId: string;
  } | null>(null);
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const currentPage = Math.min(page, Math.max(1, Math.ceil(rows.length / pageSize)));

  async function update(
    row: AnomalyTableRow,
    input: UpdateAnomalyInput,
  ): Promise<boolean> {
    setBusyRowKey(getRowKey(row));
    setActionError(null);
    try {
      await onUpdateAnomaly(row.sensor.id, row.anomaly, input);
      return true;
    } catch (err) {
      setActionError(err instanceof Error ? err.message : '無法更新異常資料。');
      return false;
    } finally {
      setBusyRowKey(null);
    }
  }

  async function confirmStatusChange() {
    if (!pendingStatus) return;
    const saved = await update(pendingStatus.row, {
      resolutionStatus: pendingStatus.status,
    });
    if (saved) setPendingStatus(null);
  }

  const isPendingBusy = pendingStatus
    ? busyRowKey === getRowKey(pendingStatus.row)
    : false;

  return (
    <div aria-label="異常紀錄">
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
              {rows
                .slice((currentPage - 1) * pageSize, currentPage * pageSize)
                .map((row, index) => {
                  const { anomaly, sensor } = row;
                  const rowKey = getRowKey(row);
                  const isBusy = busyRowKey === rowKey;
                  return (
                    <tr key={`${rowKey}:${index}`} data-testid={`anomaly-row-${anomaly.id}`}>
                      <td className="numeric">{anomaly.id}</td>
                      <td className="numeric">
                        <button
                          type="button"
                          className="inline-link-button"
                          onClick={() => onSelectSensor(sensor)}
                        >
                          {sensor.id}
                        </button>
                      </td>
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
                      <td>{anomaly.updatedBy || '—'}</td>
                      <td>
                        {anomaly.logIds.length > 0 ? (
                          <div className="anomaly-log-links">
                            {anomaly.logIds.map((logId) => (
                              <button
                                key={logId}
                                type="button"
                                className="inline-link-button numeric"
                                onClick={() =>
                                  setActiveLog({
                                    factoryId: anomaly.factoryId,
                                    sensor,
                                    logId,
                                  })
                                }
                              >
                                {logId}
                              </button>
                            ))}
                          </div>
                        ) : <span>—</span>}
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
          <Pagination
            currentPage={currentPage}
            pageSize={pageSize}
            totalItems={rows.length}
            onPageChange={setPage}
          />
        </div>
      )}

      {activeLog ? (
        <SensorLogDetailModal
          factoryId={activeLog.factoryId}
          sensorId={activeLog.sensor.id}
          logId={activeLog.logId}
          sensor={activeLog.sensor}
          onClose={() => setActiveLog(null)}
        />
      ) : null}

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
                disabled={isPendingBusy}
                onClick={() => void confirmStatusChange()}
              >
                {isPendingBusy ? '更新中…' : '確認'}
              </button>
              <button
                type="button"
                className="secondary-button"
                disabled={isPendingBusy}
                onClick={() => setPendingStatus(null)}
              >
                取消
              </button>
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}