import type { AuthService } from '../model/authInterface';
import type { AuthUser, LoginInput, RegisterInput } from '../model/authTypes';
import type { EmployeeRecord } from '../model/types';
import {
  mapEmployeeRecordDto,
  type EmployeeRecordDto,
} from './apiDtos';
import { createApiClient, createFetchTransport } from './apiClient';
import { isNotFoundError, isUnauthorizedError } from './apiError';
import { API_ROUTES } from './apiRoutes';

interface AuthUserDto {
  readonly user_id: string;
  readonly username: string;
  readonly display_name: string;
  readonly role: 'owner' | 'employee';
  readonly owned_factory_ids: readonly string[];
  readonly assigned_factory_ids: readonly string[];
  readonly job_title?: string;
  readonly telephone?: string;
}

function mapAuthUser(dto: AuthUserDto): AuthUser {
  return {
    id: dto.user_id,
    username: dto.username,
    displayName: dto.display_name,
    role: dto.role,
    ownedFactoryIds: [...dto.owned_factory_ids],
    assignedFactoryIds: [...dto.assigned_factory_ids],
    jobTitle: dto.job_title,
    telephone: dto.telephone,
  };
}

export function createHttpAuthService(baseUrl = ''): AuthService {
  const api = createApiClient(createFetchTransport({ baseUrl, credentials: 'include' }));

  return {
    async getCurrentUser(): Promise<AuthUser | null> {
      try {
        return mapAuthUser(await api.get<AuthUserDto>(API_ROUTES.auth.me()));
      } catch (error) {
        if (isUnauthorizedError(error)) return null;
        throw error;
      }
    },

    async login(input: LoginInput): Promise<AuthUser> {
      const user = await api.post<AuthUserDto>(API_ROUTES.auth.login(), {
        username: input.username,
        password: input.password,
      });
      return mapAuthUser(user);
    },

    async register(input: RegisterInput): Promise<AuthUser> {
      const user = await api.post<AuthUserDto>(API_ROUTES.auth.register(), {
        username: input.username,
        display_name: input.displayName,
        password: input.password,
        role: input.role,
        ...(input.ownedFactoryId ? { owned_factory_id: input.ownedFactoryId } : {}),
        ...(input.jobTitle ? { job_title: input.jobTitle } : {}),
        ...(input.telephone ? { telephone: input.telephone } : {}),
      });
      return mapAuthUser(user);
    },

    async logout(): Promise<void> {
      try {
        await api.post(API_ROUTES.auth.logout());
      } catch (error) {
        if (!isUnauthorizedError(error)) throw error;
      }
    },

    async searchAvailableEmployeeForFactory(
      factoryId: string,
      query: string,
    ): Promise<AuthUser | null> {
      try {
        const user = await api.get<AuthUserDto>(
          API_ROUTES.factories.availableEmployees(factoryId, query.trim()),
        );
        return mapAuthUser(user);
      } catch (error) {
        if (isNotFoundError(error)) return null;
        throw error;
      }
    },

    async addEmployeeToFactory(
      factoryId: string,
      employeeUserId: string,
      isCompanyEmployee = true,
    ): Promise<EmployeeRecord> {
      const employee = await api.post<EmployeeRecordDto>(
        API_ROUTES.factories.employees(factoryId),
        {
          employee_user_id: employeeUserId,
          is_company_employee: isCompanyEmployee,
        },
      );
      return mapEmployeeRecordDto(employee);
    },
  };
}
