import { useCallback, useState } from 'react';
import { useAsyncQuery } from '../../controller/useAsyncQuery';
import { useAuth } from '../../model/authContextDef';
import { canManageFactoryAssets } from '../../model/authTypes';
import { useQueryService } from '../../model/queryServiceContext';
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
  const queryService = useQueryService();
  const { currentUser } = useAuth();
  const [refreshTick, setRefreshTick] = useState(0);

  const canManageSensors = canManageFactoryAssets(currentUser, factoryId);

  const queryState = useAsyncQuery<SensorDetailsPageData>(
    queryService,
    `sensor-details:${factoryId}:${sensorId}:${refreshTick}:${currentUser?.id ?? 'guest'}`,
    async () => {
      const [factory, sensor] = await Promise.all([
        queryService.getFactoryById(factoryId),
        queryService.getSensorById(factoryId, sensorId),
      ]);

      if (!factory) {
        return {
          status: 'not-found',
          message: `Factory "${factoryId}" does not exist.`,
        };
      }

      if (!sensor) {
        return {
          status: 'not-found',
          message: `Sensor "${sensorId}" does not exist at ${factory.name}.`,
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
          'Only the Factory Owner of this factory can edit sensors.',
        );
      }
      await queryService.updateSensor(factoryId, sensorId, input);
      setRefreshTick((tick) => tick + 1);
    },
    [canManageSensors, queryService, factoryId, sensorId],
  );

  const deleteSensor = useCallback(async (): Promise<void> => {
    if (!canManageSensors) {
      throw new Error(
        'Only the Factory Owner of this factory can delete sensors.',
      );
    }
    await queryService.deleteSensor(factoryId, sensorId);
  }, [canManageSensors, queryService, factoryId, sensorId]);

  return {
    queryState,
    canManageSensors,
    updateSensor,
    deleteSensor,
  };
}
