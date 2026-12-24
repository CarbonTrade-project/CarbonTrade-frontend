/**
 * Single source of truth for all back-end API route templates.
 * To change an endpoint path or API version, edit only this file.
 */
export const API_ROUTE_TEMPLATES = {
  authMe: '/api/v1/auth/me',
  authLogin: '/api/v1/auth/login',
  authRegister: '/api/v1/auth/register',
  authLogout: '/api/v1/auth/logout',
  availableFactoryEmployees: '/api/v1/factories/:factoryId/available-employees',
  factoriesList: '/api/v1/factories',
  factoryDetail: '/api/v1/factories/:factoryId',
  factorySales: '/api/v1/factories/:factoryId/sales',
  exchangeDetail: '/api/v1/exchanges/:exchangeId',
  factorySensors: '/api/v1/factories/:factoryId/sensors',
  factorySensorDetail: '/api/v1/factories/:factoryId/sensors/:sensorId',
  factorySensorLogs: '/api/v1/factories/:factoryId/sensors/:sensorId/logs',
  factorySensorLogDetail:
    '/api/v1/factories/:factoryId/sensors/:sensorId/logs/:logId',
  factorySensorAnomalies:
    '/api/v1/factories/:factoryId/sensors/:sensorId/anomalies',
  factorySensorAnomalyDetail:
    '/api/v1/factories/:factoryId/sensors/:sensorId/anomalies/:anomalyId',
  factoryEmployees: '/api/v1/factories/:factoryId/employees',
  factoryEmployeeDetail: '/api/v1/factories/:factoryId/employees/:employeeId',
  factoryApiKeys: '/api/v1/factories/:factoryId/api-keys',
  factoryApiKeyDetail: '/api/v1/factories/:factoryId/api-keys/:keyId',
  factoryAnomalies: '/api/v1/factories/:factoryId/sensors/anomalies',
} as const;

export function buildRoutePath(
  template: string,
  params: Readonly<Record<string, string>> = {},
): string {
  return template.replace(/:([A-Za-z0-9_]+)/g, (_match, key: string) => {
    const value = params[key];
    return value !== undefined ? encodeURIComponent(value) : `:${key}`;
  });
}

export function matchRouteTemplate(
  template: string,
  path: string,
): Record<string, string> | null {
  const cleanPath = path.split('?')[0];
  const templateSegments = template.split('/').filter((segment) => segment.length > 0);
  const pathSegments = cleanPath.split('/').filter((segment) => segment.length > 0);

  if (templateSegments.length !== pathSegments.length) {
    return null;
  }

  const params: Record<string, string> = {};
  for (let i = 0; i < templateSegments.length; i += 1) {
    const tplSeg = templateSegments[i];
    const pathSeg = pathSegments[i];
    if (tplSeg.startsWith(':')) {
      try {
        params[tplSeg.slice(1)] = decodeURIComponent(pathSeg);
      } catch {
        params[tplSeg.slice(1)] = pathSeg;
      }
    } else if (tplSeg !== pathSeg) {
      return null;
    }
  }

  return params;
}

export const API_ROUTES = {
  auth: {
    me: () => buildRoutePath(API_ROUTE_TEMPLATES.authMe),
    login: () => buildRoutePath(API_ROUTE_TEMPLATES.authLogin),
    register: () => buildRoutePath(API_ROUTE_TEMPLATES.authRegister),
    logout: () => buildRoutePath(API_ROUTE_TEMPLATES.authLogout),
  },
  factories: {
    list: () => buildRoutePath(API_ROUTE_TEMPLATES.factoriesList),
    searchByName: (name: string) =>
      `${buildRoutePath(API_ROUTE_TEMPLATES.factoriesList)}?name__icontains=${encodeURIComponent(name)}`,
    detail: (factoryId: string) =>
      buildRoutePath(API_ROUTE_TEMPLATES.factoryDetail, { factoryId }),
    sales: (factoryId: string) =>
      buildRoutePath(API_ROUTE_TEMPLATES.factorySales, { factoryId }),
    sensors: (factoryId: string, query?: string) => {
      const base = buildRoutePath(API_ROUTE_TEMPLATES.factorySensors, { factoryId });
      const trimmed = query?.trim();
      return trimmed ? `${base}?q=${encodeURIComponent(trimmed)}` : base;
    },
    sensorDetail: (factoryId: string, sensorId: string) =>
      buildRoutePath(API_ROUTE_TEMPLATES.factorySensorDetail, {
        factoryId,
        sensorId,
      }),
    sensorLogs: (factoryId: string, sensorId: string) =>
      buildRoutePath(API_ROUTE_TEMPLATES.factorySensorLogs, {
        factoryId,
        sensorId,
      }),
    sensorLogDetail: (factoryId: string, sensorId: string, logId: string) =>
      buildRoutePath(API_ROUTE_TEMPLATES.factorySensorLogDetail, {
        factoryId,
        sensorId,
        logId,
      }),
    sensorAnomalies: (factoryId: string, sensorId: string, query?: string) => {
      const base = buildRoutePath(API_ROUTE_TEMPLATES.factorySensorAnomalies, {
        factoryId,
        sensorId,
      });
      const trimmed = query?.trim();
      return trimmed ? `${base}?q=${encodeURIComponent(trimmed)}` : base;
    },
    sensorAnomalyDetail: (
      factoryId: string,
      sensorId: string,
      anomalyId: string,
    ) =>
      buildRoutePath(API_ROUTE_TEMPLATES.factorySensorAnomalyDetail, {
        factoryId,
        sensorId,
        anomalyId,
      }),
    employees: (factoryId: string, query?: string) => {
      const base = buildRoutePath(API_ROUTE_TEMPLATES.factoryEmployees, { factoryId });
      const trimmed = query?.trim();
      return trimmed ? `${base}?q=${encodeURIComponent(trimmed)}` : base;
    },
    availableEmployees: (factoryId: string, query: string) =>
      `${buildRoutePath(API_ROUTE_TEMPLATES.availableFactoryEmployees, { factoryId })}?query=${encodeURIComponent(query)}`,
    employeeDetail: (factoryId: string, employeeId: string) =>
      buildRoutePath(API_ROUTE_TEMPLATES.factoryEmployeeDetail, {
        factoryId,
        employeeId,
      }),
    apiKeys: (factoryId: string) =>
      buildRoutePath(API_ROUTE_TEMPLATES.factoryApiKeys, { factoryId }),
    apiKeyDetail: (factoryId: string, keyId: number | string) =>
      buildRoutePath(API_ROUTE_TEMPLATES.factoryApiKeyDetail, {
        factoryId,
        keyId: String(keyId),
      }),
    anomalies: (factoryId: string, query?: string) => {
      const base = buildRoutePath(API_ROUTE_TEMPLATES.factoryAnomalies, {
        factoryId,
      });
      const trimmed = query?.trim();
      return trimmed ? `${base}?q=${encodeURIComponent(trimmed)}` : base;
    },
  },
  exchanges: {
    detail: (exchangeId: string) =>
      buildRoutePath(API_ROUTE_TEMPLATES.exchangeDetail, { exchangeId }),
  },

} as const;

export function getApiBaseUrl(): string {
  const raw = import.meta.env.VITE_API_BASE_URL;
  if (typeof raw !== 'string') {
    return '';
  }
  return raw.trim().replace(/\/+$/, '');
}
