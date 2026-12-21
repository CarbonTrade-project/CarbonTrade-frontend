import type { AuthService } from '../model/authInterface';
import type {
  AuthUser,
  LoginInput,
  RegisterInput,
  UpdateProfileInput,
} from '../model/authTypes';
import type { EmployeeRecord } from '../model/types';
import {
  EmployeeCodec,
  FactoryCodec,
  type EmployeeRecordDto,
} from './dtos';
import { createApiClient, createFetchTransport } from './apiClient';
import { isNotFoundError, isUnauthorizedError } from './apiError';
import { API_ROUTES } from './apiRoutes';
import {
  clearAccessToken,
  getAccessToken,
  setAccessToken,
} from './authTokenStorage';

interface AuthUserDto {
  readonly user_id: string;
  readonly username: string;
  readonly display_name: string;
  readonly role: 'owner' | 'employee';
  readonly owned_factory_ids: readonly string[];
  readonly assigned_factory_ids: readonly string[];
  readonly job_title?: string;
  readonly telephone?: string;
  readonly access_token?: string;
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
  const api = createApiClient(createFetchTransport({ baseUrl }));

  return {
    async getCurrentUser(): Promise<AuthUser | null> {
      if (!getAccessToken()) {
        return null;
      }
      try {
        return mapAuthUser(await api.get<AuthUserDto>(API_ROUTES.auth.me()));
      } catch (error) {
        if (isUnauthorizedError(error)) {
          clearAccessToken();
          return null;
        }
        throw error;
      }
    },

    async login(input: LoginInput): Promise<AuthUser> {
      const user = await api.post<AuthUserDto>(API_ROUTES.auth.login(), {
        username: input.username,
        password: input.password,
      });
      if (user.access_token) {
        setAccessToken(user.access_token);
      }
      return mapAuthUser(user);
    },

    async register(input: RegisterInput): Promise<AuthUser> {
      const user = await api.post<AuthUserDto>(API_ROUTES.auth.register(), {
        username: input.username,
        display_name: input.displayName,
        password: input.password,
        role: input.role,
        ...(input.ownedFactoryId ? { owned_factory_id: input.ownedFactoryId } : {}),
        ...(input.newFactory
          ? { new_factory: FactoryCodec.toCreate(input.newFactory) }
          : {}),
        ...(input.jobTitle ? { job_title: input.jobTitle } : {}),
        ...(input.telephone ? { telephone: input.telephone } : {}),
      });
      if (user.access_token) {
        setAccessToken(user.access_token);
      }
      return mapAuthUser(user);
    },

    async updateProfile(input: UpdateProfileInput): Promise<AuthUser> {
      const user = await api.patch<AuthUserDto>(API_ROUTES.auth.me(), {
        ...(input.displayName !== undefined ? { display_name: input.displayName } : {}),
        ...(input.jobTitle !== undefined ? { job_title: input.jobTitle } : {}),
        ...(input.telephone !== undefined ? { telephone: input.telephone } : {}),
        ...(input.currentPassword ? { current_password: input.currentPassword } : {}),
        ...(input.newPassword ? { new_password: input.newPassword } : {}),
      });
      return mapAuthUser(user);
    },

    async logout(): Promise<void> {
      try {
        await api.post(API_ROUTES.auth.logout());
      } catch (error) {
        if (!isUnauthorizedError(error)) throw error;
      } finally {
        clearAccessToken();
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
    ): Promise<EmployeeRecord> {
      const employee = await api.post<EmployeeRecordDto>(
        API_ROUTES.factories.employees(factoryId),
        {
          employee_user_id: employeeUserId,
        },
      );
      return EmployeeCodec.fromApi(employee);
    },
  };
}
