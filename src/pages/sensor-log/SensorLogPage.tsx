import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  EmptyMessage,
  LoadingMessage,
  NotFoundMessage,
  ReadErrorMessage,
} from '../../components/QueryStateView';
import { SensorLogDetailModal } from './SensorLogDetailModal';
import { SensorLogTable } from './SensorLogTable';
import { useSensorLogController } from './useSensorLogController';

export function SensorLogPage() {
  const { factoryId = '', sensorId = '' } = useParams();
  const location = useLocation();
  const routeState = location.state as { readonly openLogId?: unknown } | null;
  const openLogId = typeof routeState?.openLogId === 'string'
    ? routeState.openLogId
    : undefined;
  const { queryState } = useSensorLogController(factoryId, sensorId);

  const [manualLogId, setManualLogId] = useState<string | null>(null);
  const [dismissedOpenLogId, setDismissedOpenLogId] = useState<string | null>(null);

  const detailsHref = `/factories/${encodeURIComponent(factoryId)}/sensors/${encodeURIComponent(sensorId)}`;
  const sensorsHref = `/factories/${encodeURIComponent(factoryId)}/sensors`;

  const backToDetailsLink = {
    label: '返回感測器資訊',
    href: detailsHref,
  };

  if (queryState.status === 'loading') {
    return (
      <section className="page-section">
        <LoadingMessage label="正在載入感測器日誌…" />
      </section>
    );
  }

  if (queryState.status === 'error') {
    return (
      <section className="page-section">
        <ReadErrorMessage
          message={queryState.message}
          backLink={backToDetailsLink}
        />
      </section>
    );
  }

  if (queryState.status === 'not-found') {
    const isMissingFactory = queryState.message.startsWith('找不到工廠');
    return (
      <section className="page-section">
        <NotFoundMessage
          message={queryState.message}
          backLink={
            isMissingFactory
              ? {
                  label: '返回工廠列表',
                  href: '/',
                }
              : {
                  label: '返回感測器列表',
                  href: sensorsHref,
                }
          }
        />
      </section>
    );
  }

  if (queryState.status === 'empty') {
    return (
      <section className="page-section">
        <EmptyMessage title="目前沒有感測器日誌。" />
      </section>
    );
  }

  const { factory, sensor, entries } = queryState.data;

  const initialOpenLogId =
    openLogId && dismissedOpenLogId !== openLogId ? openLogId : null;
  const activeLogId = manualLogId ?? initialOpenLogId;

  const closeModal = () => {
    setManualLogId(null);
    if (openLogId) {
      setDismissedOpenLogId(openLogId);
    }
  };

  return (
    <section className="page-section" aria-labelledby="sensor-log-heading">
      <div className="breadcrumb-row">
        <Link to={detailsHref} className="back-link">
          ← 返回感測器 {sensor.id} 資訊
        </Link>
      </div>

      <header className="page-header">
        <p className="meta-label">
          感測器日誌 — {factory.name}（{factory.id}）／{sensor.manufacturer_model}
        </p>
        <h1 id="sensor-log-heading" className="page-title numeric">
          {sensor.id} 日誌
        </h1>
      </header>

      {entries.length === 0 ? (
        <EmptyMessage
          title="目前沒有日誌紀錄"
          description={`感測器 ${sensor.id} 尚無日誌紀錄。`}
        />
      ) : (
        <SensorLogTable
          entries={entries}
          onSelectEntry={(entry) => setManualLogId(entry.id)}
        />
      )}

      {activeLogId && (
        <SensorLogDetailModal
          factoryId={factoryId}
          sensorId={sensorId}
          logId={activeLogId}
          sensor={sensor}
          onClose={closeModal}
        />
      )}
    </section>
  );
}