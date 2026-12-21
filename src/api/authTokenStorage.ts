const ACCESS_TOKEN_STORAGE_KEY = 'carbontrade.auth.access_token';

export function getAccessToken(): string | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    const token = window.localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY);
    return token && token.trim().length > 0 ? token.trim() : null;
  } catch {
    return null;
  }
}

export function setAccessToken(token: string): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    const trimmed = token.trim();
    if (trimmed.length > 0) {
      window.localStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, trimmed);
    }
  } catch {
    // Ignore storage failures in restricted environments.
  }
}

export function clearAccessToken(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    window.localStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage failures in restricted environments.
  }
}
