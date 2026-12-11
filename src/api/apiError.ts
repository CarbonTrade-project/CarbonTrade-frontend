export type ApiErrorCode =
  | 'NETWORK_ERROR'
  | 'TIMEOUT'
  | 'BAD_REQUEST'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'SERVER_ERROR'
  | 'INVALID_RESPONSE'
  | 'UNKNOWN_ERROR';

export interface ApiErrorEnvelope {
  readonly code?: string;
  readonly message?: string;
  readonly details?: unknown;
}

export interface ApiErrorOptions {
  readonly code: ApiErrorCode;
  readonly status: number | null;
  readonly message: string;
  readonly serverCode?: string;
  readonly details?: unknown;
  readonly cause?: unknown;
}

export class ApiError extends Error {
  readonly code: ApiErrorCode;
  readonly status: number | null;
  readonly serverCode?: string;
  readonly details?: unknown;

  constructor(options: ApiErrorOptions) {
    super(options.message, options.cause ? { cause: options.cause } : undefined);
    this.name = 'ApiError';
    this.code = options.code;
    this.status = options.status;
    this.serverCode = options.serverCode;
    this.details = options.details;
  }
}

function isObjectRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function statusToErrorCode(status: number): ApiErrorCode {
  if (status === 400 || status === 422) return 'BAD_REQUEST';
  if (status === 401) return 'UNAUTHORIZED';
  if (status === 403) return 'FORBIDDEN';
  if (status === 404) return 'NOT_FOUND';
  if (status >= 500) return 'SERVER_ERROR';
  return 'UNKNOWN_ERROR';
}

function defaultMessageForStatus(status: number): string {
  switch (statusToErrorCode(status)) {
    case 'BAD_REQUEST':
      return 'The API request was rejected due to invalid parameters.';
    case 'UNAUTHORIZED':
      return 'Authentication is required to access this resource.';
    case 'FORBIDDEN':
      return 'You do not have permission to access this resource.';
    case 'NOT_FOUND':
      return 'The requested record does not exist.';
    case 'SERVER_ERROR':
      return `The server encountered an error (HTTP ${status}).`;
    default:
      return `Unexpected API error (HTTP ${status}).`;
  }
}

export function parseHttpErrorResponse(status: number, body: unknown): ApiError {
  const code = statusToErrorCode(status);
  let serverCode: string | undefined;
  let message = defaultMessageForStatus(status);
  let details: unknown;

  if (isObjectRecord(body)) {
    if (typeof body.code === 'string' && body.code.trim().length > 0) {
      serverCode = body.code.trim();
    }
    if (typeof body.message === 'string' && body.message.trim().length > 0) {
      message = body.message.trim();
    } else if (typeof body.detail === 'string' && body.detail.trim().length > 0) {
      message = body.detail.trim();
    }
    if ('details' in body) {
      details = body.details;
    }
  }

  return new ApiError({
    code,
    status,
    message,
    serverCode,
    details,
  });
}

export function normalizeApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (error instanceof DOMException && error.name === 'AbortError') {
    return new ApiError({
      code: 'TIMEOUT',
      status: null,
      message: 'The API request timed out. Please try again.',
      cause: error,
    });
  }

  if (error instanceof TypeError) {
    return new ApiError({
      code: 'NETWORK_ERROR',
      status: null,
      message: 'Unable to reach the API server. Check your network connection.',
      cause: error,
    });
  }

  if (error instanceof Error) {
    if (error.name === 'AbortError') {
      return new ApiError({
        code: 'TIMEOUT',
        status: null,
        message: 'The API request timed out. Please try again.',
        cause: error,
      });
    }
    return new ApiError({
      code: 'UNKNOWN_ERROR',
      status: null,
      message: error.message || 'An unexpected API error occurred.',
      cause: error,
    });
  }

  return new ApiError({
    code: 'UNKNOWN_ERROR',
    status: null,
    message: 'An unexpected API error occurred.',
    cause: error,
  });
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export function isNotFoundError(error: unknown): boolean {
  return error instanceof ApiError && error.code === 'NOT_FOUND';
}

export function isUnauthorizedError(error: unknown): boolean {
  return error instanceof ApiError && error.code === 'UNAUTHORIZED';
}

export function getApiErrorMessage(error: unknown): string {
  const normalized = normalizeApiError(error);
  return normalized.message;
}
