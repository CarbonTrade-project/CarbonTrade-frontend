import { getAccessToken } from './authTokenStorage';
import { matchRouteTemplate } from './apiRoutes';
import {
  ApiError,
  isUnauthorizedError,
  normalizeApiError,
  parseHttpErrorResponse,
} from './apiError';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface ApiRequest {
  readonly method: HttpMethod;
  readonly path: string;
  readonly body?: unknown;
  readonly headers?: Readonly<Record<string, string>>;
  readonly signal?: AbortSignal;
}

export interface ApiResponse {
  readonly status: number;
  readonly ok: boolean;
  readonly data: unknown;
}

export type ApiTransport = (request: ApiRequest) => Promise<ApiResponse>;
export type ApiTransportWrapper = (transport: ApiTransport) => ApiTransport;

export interface MockRouteContext {
  readonly request: ApiRequest;
  readonly params: Readonly<Record<string, string>>;
}

export type MockRouteHandler = (
  context: MockRouteContext,
) => unknown | ApiResponse | Promise<unknown | ApiResponse>;

/**
 * 以 `"METHOD /api/v1/..."` 為 key 的 mock 對應表，支援 `:param` 路由參數。
 */
export type MockRouteTable = Readonly<Record<string, MockRouteHandler>>;

export interface FetchTransportOptions {
  readonly baseUrl?: string;
  readonly timeoutMs?: number;
  readonly defaultHeaders?: Readonly<Record<string, string>>;
  readonly fetchImpl?: typeof fetch;
  readonly credentials?: RequestCredentials;
}

export interface ApiClient {
  request<T>(request: ApiRequest): Promise<T>;
  get<T>(path: string, headers?: Readonly<Record<string, string>>): Promise<T>;
  post<T>(
    path: string,
    body?: unknown,
    headers?: Readonly<Record<string, string>>,
  ): Promise<T>;
  patch<T>(
    path: string,
    body?: unknown,
    headers?: Readonly<Record<string, string>>,
  ): Promise<T>;
  delete<T = void>(
    path: string,
    headers?: Readonly<Record<string, string>>,
  ): Promise<T>;
}

const DEFAULT_TIMEOUT_MS = 10_000;

const AUTH_ENDPOINTS = new Set([
  '/api/v1/auth/me',
  '/api/v1/auth/login',
  '/api/v1/auth/register',
  '/api/v1/auth/logout',
]);

function shouldDispatchUnauthorizedEvent(path: string): boolean {
  const cleanPath = path.split('?')[0];
  return !AUTH_ENDPOINTS.has(cleanPath);
}

/**
 * 統一組裝每次 fetch 請求的 Header：
 * - Accept: application/json
 * - Authorization: Bearer <token>（若有登入 token 且未手動覆寫）
 * - Content-Type: application/json（非 GET 且有 body 時）
 */
export function buildRequestHeaders(
  request: ApiRequest,
  defaultHeaders: Readonly<Record<string, string>> = {},
): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...defaultHeaders,
    ...request.headers,
  };

  const accessToken = getAccessToken();
  if (accessToken && !headers['Authorization']) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  const hasBody = request.body !== undefined && request.method !== 'GET';
  if (hasBody && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  return headers;
}

/**
 * 底層 fetch 傳輸層：只負責發送 HTTP 請求、超時控制與解析 JSON。
 */
export function createFetchTransport(
  options: FetchTransportOptions = {},
): ApiTransport {
  const {
    baseUrl = '',
    timeoutMs = DEFAULT_TIMEOUT_MS,
    defaultHeaders = {},
    fetchImpl = globalThis.fetch,
    credentials = 'include',
  } = options;

  const normalizedBaseUrl = baseUrl.trim().replace(/\/+$/, '');

  return async (request: ApiRequest): Promise<ApiResponse> => {
    const controller = new AbortController();
    const timer =
      timeoutMs > 0
        ? setTimeout(() => {
            controller.abort();
          }, timeoutMs)
        : null;

    const handleExternalAbort = () => controller.abort();
    if (request.signal) {
      if (request.signal.aborted) {
        controller.abort();
      } else {
        request.signal.addEventListener('abort', handleExternalAbort, {
          once: true,
        });
      }
    }

    const url = `${normalizedBaseUrl}${request.path}`;
    const headers = buildRequestHeaders(request, defaultHeaders);
    const hasBody = request.body !== undefined && request.method !== 'GET';

    try {
      const response = await fetchImpl(url, {
        method: request.method,
        headers,
        credentials,
        body: hasBody ? JSON.stringify(request.body) : undefined,
        signal: controller.signal,
      });

      const text = await response.text();
      let data: unknown = null;

      if (text.length > 0) {
        try {
          data = JSON.parse(text);
        } catch (parseError) {
          if (response.ok) {
            throw new ApiError({
              code: 'INVALID_RESPONSE',
              status: response.status,
              message: 'The API returned malformed JSON data.',
              cause: parseError,
            });
          }
          data = { message: text };
        }
      }

      return {
        status: response.status,
        ok: response.ok,
        data,
      };
    } finally {
      if (timer !== null) {
        clearTimeout(timer);
      }
      if (request.signal) {
        request.signal.removeEventListener('abort', handleExternalAbort);
      }
    }
  };
}

/**
 * Mock 資料注入組合器：符合 mocks 路由表就回傳 mock，沒設定就走原本的真實 API。
 */
function isApiResponse(value: unknown): value is ApiResponse {
  return (
    typeof value === 'object'
    && value !== null
    && 'status' in value
    && 'ok' in value
    && 'data' in value
    && typeof (value as ApiResponse).status === 'number'
    && typeof (value as ApiResponse).ok === 'boolean'
  );
}

export function withMock(mocks: MockRouteTable): ApiTransportWrapper {
  const entries = Object.entries(mocks).map(([pattern, handler]) => {
    const spaceIndex = pattern.indexOf(' ');
    const method = (spaceIndex > 0 ? pattern.slice(0, spaceIndex) : 'GET').toUpperCase();
    const template = spaceIndex > 0 ? pattern.slice(spaceIndex + 1).trim() : pattern.trim();
    return { method, template, handler };
  });

  return (transport: ApiTransport): ApiTransport => {
    if (entries.length === 0) {
      return transport;
    }

    return async (request: ApiRequest): Promise<ApiResponse> => {
      for (const entry of entries) {
        if (entry.method !== request.method) continue;
        const params = matchRouteTemplate(entry.template, request.path);
        if (!params) continue;

        const result = await entry.handler({ request, params });
        if (isApiResponse(result)) {
          return result;
        }
        return {
          status: 200,
          ok: true,
          data: result,
        };
      }

      return transport(request);
    };
  };
}

/**
 * 錯誤正規化組合器：將網路錯誤、逾時與非 2xx HTTP 狀態統一轉成 ApiError。
 */
export function withErrorHandling(transport: ApiTransport): ApiTransport {
  return async (request: ApiRequest): Promise<ApiResponse> => {
    let response: ApiResponse;
    try {
      response = await transport(request);
    } catch (error) {
      throw normalizeApiError(error);
    }

    if (!response.ok) {
      throw parseHttpErrorResponse(response.status, response.data);
    }

    return response;
  };
}

/**
 * 認證錯誤組合器：當受保護 API 回傳 401 時派發全域事件通知 AuthContext。
 */
export function withAuthError(transport: ApiTransport): ApiTransport {
  return async (request: ApiRequest): Promise<ApiResponse> => {
    try {
      return await transport(request);
    } catch (error) {
      if (
        isUnauthorizedError(error) &&
        shouldDispatchUnauthorizedEvent(request.path) &&
        typeof window !== 'undefined'
      ) {
        window.dispatchEvent(new Event('carbontrade:unauthorized'));
      }
      throw error;
    }
  };
}

export function createApiClient(transport: ApiTransport): ApiClient {
  const execute = withAuthError(withErrorHandling(transport));

  async function request<T>(req: ApiRequest): Promise<T> {
    const response = await execute(req);
    return response.data as T;
  }

  return {
    request,
    get<T>(path: string, headers?: Readonly<Record<string, string>>) {
      return request<T>({ method: 'GET', path, headers });
    },
    post<T>(
      path: string,
      body?: unknown,
      headers?: Readonly<Record<string, string>>,
    ) {
      return request<T>({ method: 'POST', path, body, headers });
    },
    patch<T>(
      path: string,
      body?: unknown,
      headers?: Readonly<Record<string, string>>,
    ) {
      return request<T>({ method: 'PATCH', path, body, headers });
    },
    delete<T = void>(
      path: string,
      headers?: Readonly<Record<string, string>>,
    ) {
      return request<T>({ method: 'DELETE', path, headers });
    },
  };
}
