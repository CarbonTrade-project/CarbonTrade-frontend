import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { SensorDetails, UpdateSensorInput } from '../../model/types';
import { SensorLogSidePanel } from './SensorLogSidePanel';
import { SensorSidePanel } from './SensorSidePanel';

const DRAWER_EXIT_MS = 230;

export interface SensorDrawerProps {
  readonly factoryId: string;
  readonly factoryName: string;
  readonly sensor: SensorDetails;
  readonly canManage: boolean;
  readonly initialExpandLog?: boolean;
  readonly initialOpenLogId?: string;
  readonly onUpdateSensor: (sensorId: string, input: UpdateSensorInput) => Promise<void>;
  readonly onDeleteSensor: (sensorId: string) => Promise<void>;
  readonly onClose: () => void;
}

export function SensorDrawer({
  factoryId,
  factoryName,
  sensor,
  canManage,
  initialExpandLog = false,
  initialOpenLogId,
  onUpdateSensor,
  onDeleteSensor,
  onClose,
}: SensorDrawerProps) {
  const [isDrawerClosing, setIsDrawerClosing] = useState(false);
  const [isLogExpanded, setIsLogExpanded] = useState(initialExpandLog);
  const [isLogClosing, setIsLogClosing] = useState(false);
  const drawerCloseTimerRef = useRef<number | null>(null);
  const logCloseTimerRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (drawerCloseTimerRef.current !== null) {
      window.clearTimeout(drawerCloseTimerRef.current);
      drawerCloseTimerRef.current = null;
    }
    if (logCloseTimerRef.current !== null) {
      window.clearTimeout(logCloseTimerRef.current);
      logCloseTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const requestCloseDrawer = useCallback(() => {
    if (isDrawerClosing) return;
    setIsDrawerClosing(true);
    drawerCloseTimerRef.current = window.setTimeout(() => {
      drawerCloseTimerRef.current = null;
      onClose();
    }, DRAWER_EXIT_MS);
  }, [isDrawerClosing, onClose]);

  const requestCollapseLog = useCallback(() => {
    if (!isLogExpanded || isLogClosing) return;
    setIsLogClosing(true);
    logCloseTimerRef.current = window.setTimeout(() => {
      setIsLogExpanded(false);
      setIsLogClosing(false);
      logCloseTimerRef.current = null;
    }, DRAWER_EXIT_MS);
  }, [isLogClosing, isLogExpanded]);

  const requestToggleLog = useCallback(() => {
    if (isLogExpanded && !isLogClosing) {
      requestCollapseLog();
      return;
    }
    if (logCloseTimerRef.current !== null) {
      window.clearTimeout(logCloseTimerRef.current);
      logCloseTimerRef.current = null;
    }
    setIsLogClosing(false);
    setIsLogExpanded(true);
  }, [isLogClosing, isLogExpanded, requestCollapseLog]);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        requestCloseDrawer();
      }
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [requestCloseDrawer]);

  return createPortal(
    <div
      className={`sensor-drawer-backdrop${isDrawerClosing ? ' is-closing' : ''}`}
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          requestCloseDrawer();
        }
      }}
    >
      <div className={`sensor-drawer-stack${isDrawerClosing ? ' is-closing' : ''}`}>
        {isLogExpanded ? (
          <div className={`sensor-log-wrapper${isLogClosing && !isDrawerClosing ? ' is-closing' : ''}`}>
            <SensorLogSidePanel
              factoryId={factoryId}
              sensor={sensor}
              openLogId={initialOpenLogId}
              onCollapse={requestCollapseLog}
            />
          </div>
        ) : null}

        <SensorSidePanel
          key={sensor.id}
          factoryId={factoryId}
          factoryName={factoryName}
          sensor={sensor}
          canManage={canManage}
          isLogExpanded={isLogExpanded && !isLogClosing}
          onToggleLog={requestToggleLog}
          onUpdateSensor={onUpdateSensor}
          onDeleteSensor={onDeleteSensor}
          onClose={requestCloseDrawer}
        />
      </div>
    </div>,
    document.body,
  );
}
