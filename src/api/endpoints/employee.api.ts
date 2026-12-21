import type {
  CreateEmployeeInput,
  EmployeeRecord,
  UpdateEmployeeInput,
} from '../../model/types';
import type { ApiClient } from '../apiClient';
import { isNotFoundError } from '../apiError';
import { API_ROUTES } from '../apiRoutes';
import { EmployeeCodec, type EmployeeRecordDto, type ListResponseDto } from '../dtos';

export async function getEmployeesByFactory(
  client: ApiClient,
  factoryId: string,
  query?: string,
): Promise<readonly EmployeeRecord[]> {
  try {
    const response = await client.get<ListResponseDto<EmployeeRecordDto>>(
      API_ROUTES.factories.employees(factoryId, query),
    );
    return response.items.map(EmployeeCodec.fromApi);
  } catch (error) {
    if (isNotFoundError(error)) return [];
    throw error;
  }
}

export async function createEmployee(
  client: ApiClient,
  factoryId: string,
  input: CreateEmployeeInput,
): Promise<EmployeeRecord> {
  const dto = await client.post<EmployeeRecordDto>(
    API_ROUTES.factories.employees(factoryId),
    EmployeeCodec.toCreate(input),
  );
  return EmployeeCodec.fromApi(dto);
}

export async function updateEmployee(
  client: ApiClient,
  factoryId: string,
  employeeId: string,
  input: UpdateEmployeeInput,
): Promise<EmployeeRecord> {
  const dto = await client.patch<EmployeeRecordDto>(
    API_ROUTES.factories.employeeDetail(factoryId, employeeId),
    EmployeeCodec.toUpdate(input),
  );
  return EmployeeCodec.fromApi(dto);
}

export async function deleteEmployee(
  client: ApiClient,
  factoryId: string,
  employeeId: string,
): Promise<void> {
  await client.delete(API_ROUTES.factories.employeeDetail(factoryId, employeeId));
}
