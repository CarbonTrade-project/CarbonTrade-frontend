import { useCallback, useState } from 'react';
import { useApiClient } from '../../api/apiClientContext';
import { getFactoryById } from '../../api/endpoints/factory.api';
import {
  deleteSensor as deleteSensorApi,
  getSensorById,
  updateSensor as updateSensorApi,
} from '../../api/endpoints/sensor.api';
import { useAsyncQuery } from '../../controller/useAsyncQuery';
import { useAuth } from '../../model/authContextDef';
import { canManageFactoryAssets } from '../../model/authTypes';
import type {
  FactorySummary,
  QueryState,
  SensorDetails,
  UpdateSensorInput,
} from '../../model/types';

export interface SensorDetailsPageData {
  readonly factory: FactorySummary;
  readonly sensor: SensorDetails;
}

export interface SensorDetailsControllerResult {
  readonly queryState: QueryState<SensorDetailsPageData>;
  readonly canManageSensors: boolean;
  updateSensor: (input: UpdateSensorInput) => Promise<void>;
  deleteSensor: () => Promise<void>;
}

export function useSensorDetailsController(
  factoryId: string,
  sensorId: string,
): SensorDetailsControllerResult {
  const client = useApiClient();
  const { currentUser } = useAuth();
  const [refreshTick, setRefreshTick] = useState(0);

  const canManageSensors = canManageFactoryAssets(currentUser, factoryId);

  const queryState = useAsyncQuery<SensorDetailsPageData>(
    client,
    `sensor-details:${factoryId}:${sensorId}:${refreshTick}:${currentUser?.id ?? 'guest'}`,
    async () => {
      const [factory, sensor] = await Promise.all([
        getFactoryById(client, factoryId),
        getSensorById(client, factoryId, sensorId),
      ]);

      if (!factory) {
        return {
          status: 'not-found',
          message: `找不到工廠「${factoryId}」。`,
        };
      }

      if (!sensor) {
        return {
          status: 'not-found',
          message: `${factory.name} 找不到感測器「${sensorId}」。`,
        };
      }

      return {
        status: 'ready',
        data: { factory, sensor },
      };
    },
  );

  const updateSensor = useCallback(
    async (input: UpdateSensorInput): Promise<void> => {
      if (!canManageSensors) {
        throw new Error(
          '只有此工廠的負責人可以編輯感測器。',
        );
      }
      await updateSensorApi(client, factoryId, sensorId, input);
      setRefreshTick((tick) => tick + 1);
    },
    [canManageSensors, client, factoryId, sensorId],
  );

  const deleteSensor = useCallback(async (): Promise<void> => {
    if (!canManageSensors) {
      throw new Error(
        '只有此工廠的負責人可以刪除感測器。',
      );
    }
    await deleteSensorApi(client, factoryId, sensorId);
  }, [canManageSensors, client, factoryId, sensorId]);

  return {
    queryState,
    canManageSensors,
    updateSensor,
    deleteSensor,
  };
}
