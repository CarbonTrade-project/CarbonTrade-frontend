import type {
  AnomalyRecord,
  CreateAnomalyInput,
  UpdateAnomalyInput,
} from '../../model/types';

export interface AnomalyRecordDto {
  readonly anomaly_id: string;
  readonly factory_id: string;
  readonly sensor_id: string;
  readonly type: string;
  readonly description: string;
  readonly handling_status: 0 | 1;
  readonly log_ids?: readonly string[];
  readonly handler_employee_ids?: readonly string[];
  readonly updated_by?: string;
}

export const AnomalyCodec = {
  fromApi: (dto: AnomalyRecordDto): AnomalyRecord => ({
    id: dto.anomaly_id,
    factoryId: dto.factory_id,
    sensorId: dto.sensor_id,
    type: dto.type,
    description: dto.description,
    resolutionStatus: dto.handling_status === 1 ? 'resolved' : 'unresolved',
    logIds: [...(dto.log_ids ?? [])],
    handlerEmployeeIds: [...(dto.handler_employee_ids ?? [])],
    ...(dto.updated_by !== undefined ? { updatedBy: dto.updated_by } : {}),
  }),

  toCreate: (input: CreateAnomalyInput) => ({
    type: input.type,
    description: input.description,
    log_ids: [...input.logIds],
    ...(input.handlerEmployeeIds
      ? { handler_employee_ids: [...input.handlerEmployeeIds] }
      : {}),
  }),

  toUpdate: (input: UpdateAnomalyInput) => ({
    ...(input.type !== undefined ? { type: input.type } : {}),
    ...(input.description !== undefined ? { description: input.description } : {}),
    ...(input.resolutionStatus !== undefined
      ? { handling_status: (input.resolutionStatus === 'resolved' ? 1 : 0) as 0 | 1 }
      : {}),
    ...(input.logIds !== undefined ? { log_ids: [...input.logIds] } : {}),
    ...(input.handlerEmployeeIds !== undefined
      ? { handler_employee_ids: [...input.handlerEmployeeIds] }
      : {}),
    ...(input.updatedBy !== undefined ? { updated_by: input.updatedBy } : {}),
  }),
};
