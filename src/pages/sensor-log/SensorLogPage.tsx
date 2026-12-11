import {
  EmptyMessage,
  LoadingMessage,
  NotFoundMessage,
  ReadErrorMessage,
} from '../../components/QueryStateView';
import { toHashPath } from '../../controller/navigation';
import { AnomalyPanel } from './AnomalyPanel';
import { SensorLogTable } from './SensorLogTable';
import { useSensorLogController } from './useSensorLogController';

export interface SensorLogPageProps {
  readonly factoryId: string;
  readonly sensorId: string;
  readonly onBackToSensorDetails: () => void;
  readonly onBackToSensors: () => void;
  readonly onBackToFactories: () => void;
}

export function SensorLogPage({
  factoryId,
  sensorId,
  onBackToSensorDetails,
  onBackToSensors,
  onBackToFactories,
}: SensorLogPageProps) {
  const {
    queryState,
    canUpdateAnomalies,
    confirmAnomalyResolution,
  } = useSensorLogController(factoryId, sensorId);

  const detailsHref = toHashPath({
    page: 'sensor-details',
    factoryId,
    sensorId,
  });
  const sensorsHref = toHashPath({ page: 'sensor-list', factoryId });

  const backToDetailsLink = {
    label: '返回感測器資訊',
    href: detailsHref,
    onClick: onBackToSensorDetails,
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
                  href: '#/',
                  onClick: onBackToFactories,
                }
              : {
                  label: '返回感測器列表',
                  href: sensorsHref,
                  onClick: onBackToSensors,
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

  const { factory, sensor, entries, anomalies } = queryState.data;

  return (
    <section className="page-section" aria-labelledby="sensor-log-heading">
      <div className="breadcrumb-row">
        <a
          href={detailsHref}
          className="back-link"
          onClick={(event) => {
            event.preventDefault();
            onBackToSensorDetails();
          }}
        >
          ← 返回感測器 {sensor.id} 資訊
        </a>
      </div>

      <header className="page-header">
        <p className="meta-label">
          感測器日誌 — {factory.name}（{factory.id}）／{sensor.manufacturer}{' '}
          {sensor.model}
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
        />
      )}

      <AnomalyPanel
        anomalies={anomalies}
        canOperate={canUpdateAnomalies}
        onConfirmResolution={confirmAnomalyResolution}
      />
    </section>
  );
}
