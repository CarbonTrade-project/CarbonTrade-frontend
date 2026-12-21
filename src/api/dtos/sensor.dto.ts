import type {
  CreateSensorInput,
  CreateSensorLogInput,
  SensorDetails,
  SensorLogEntry,
  UpdateSensorInput,
  UpdateSensorLogInput,
} from '../../model/types';

export interface SensorDetailsDto {
  readonly sensor_id: string;
  readonly factory_id: string;
  readonly manufacturer_model: string;
  readonly measurement_range: string;
  readonly notes: string;
}

export const SensorCodec = {
  fromApi: (dto: SensorDetailsDto): SensorDetails => ({
    id: dto.sensor_id,
    factoryId: dto.factory_id,
    manufacturer_model: dto.manufacturer_model,
    measurementRange: dto.measurement_range,
    notes: dto.notes,
  }),

  toCreate: (input: CreateSensorInput) => ({
    sensor_id: input.id,
    manufacturer_model: input.manufacturer_model,
    measurement_range: input.measurementRange,
    notes: input.notes,
  }),

  toUpdate: (input: UpdateSensorInput) => ({
    manufacturer_model: input.manufacturer_model,
    measurement_range: input.measurementRange,
    notes: input.notes,
  }),
};

export interface SensorLogEntryDto {
  readonly log_id: string;
  readonly sensor_id: string;
  readonly timestamp: string;
  readonly log_type?: string;
  readonly text: string;
}

export const SensorLogCodec = {
  fromApi: (dto: SensorLogEntryDto): SensorLogEntry => ({
    id: dto.log_id,
    sensorId: dto.sensor_id,
    timestamp: dto.timestamp,
    logType: dto.log_type,
    text: dto.text,
  }),

  toCreate: (input: CreateSensorLogInput) => ({
    timestamp: input.timestamp,
    text: input.text,
  }),

  toUpdate: (input: UpdateSensorLogInput) => ({
    timestamp: input.timestamp,
    text: input.text,
  }),
};
