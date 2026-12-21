import type {
  CreateEmployeeInput,
  EmployeeRecord,
  UpdateEmployeeInput,
} from '../../model/types';

export interface EmployeeRecordDto {
  readonly employee_id: string;
  readonly factory_id: string;
  readonly name: string;
  readonly job_title: string;
  readonly telephone: string;
}

export const EmployeeCodec = {
  fromApi: (dto: EmployeeRecordDto): EmployeeRecord => ({
    id: dto.employee_id,
    factoryId: dto.factory_id,
    name: dto.name,
    jobTitle: dto.job_title,
    telephone: dto.telephone,
  }),

  toCreate: (input: CreateEmployeeInput) => ({
    ...(input.id !== undefined ? { employee_id: input.id } : {}),
    name: input.name,
    job_title: input.jobTitle,
    telephone: input.telephone,
  }),

  toUpdate: (input: UpdateEmployeeInput) => ({
    name: input.name,
    job_title: input.jobTitle,
    telephone: input.telephone,
  }),
};
