export type FactoryTab = 'sales' | 'sensors' | 'employees';

export type AppRoute =
  | { readonly page: 'factory-list' }
  | { readonly page: 'login'; readonly returnTo?: string }
  | { readonly page: 'register'; readonly returnTo?: string }
  | { readonly page: 'sale-records'; readonly factoryId: string }
  | {
      readonly page: 'exchange-details';
      readonly factoryId: string;
      readonly exchangeId: string;
    }
  | { readonly page: 'sensor-list'; readonly factoryId: string }
  | {
      readonly page: 'sensor-details';
      readonly factoryId: string;
      readonly sensorId: string;
    }
  | {
      readonly page: 'sensor-log';
      readonly factoryId: string;
      readonly sensorId: string;
    }
  | { readonly page: 'employee-list'; readonly factoryId: string }
  | { readonly page: 'not-found'; readonly path: string };

function decodeSegment(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

export function parseHashRoute(rawHash: string): AppRoute {
  const withoutHash = rawHash.startsWith('#') ? rawHash.slice(1) : rawHash;
  const [rawPath, rawQuery = ''] = withoutHash.split('?');
  const pathOnly = rawPath.trim();
  const queryParams = new URLSearchParams(rawQuery);
  const returnTo = queryParams.get('returnTo') ?? undefined;

  if (pathOnly === '' || pathOnly === '/') {
    return { page: 'factory-list' };
  }

  if (pathOnly === '/login') {
    return returnTo ? { page: 'login', returnTo } : { page: 'login' };
  }

  if (pathOnly === '/register') {
    return returnTo ? { page: 'register', returnTo } : { page: 'register' };
  }

  const segments = pathOnly.split('/').filter((part) => part.length > 0);

  if (segments[0] === 'factories' && segments.length >= 2) {
    const factoryId = decodeSegment(segments[1]);

    if (segments.length === 2 || (segments.length === 3 && segments[2] === 'sales')) {
      return { page: 'sale-records', factoryId };
    }

    if (segments.length === 4 && segments[2] === 'exchanges') {
      return {
        page: 'exchange-details',
        factoryId,
        exchangeId: decodeSegment(segments[3]),
      };
    }

    if (segments.length === 3 && segments[2] === 'sensors') {
      return { page: 'sensor-list', factoryId };
    }

    if (segments.length === 4 && segments[2] === 'sensors') {
      return {
        page: 'sensor-details',
        factoryId,
        sensorId: decodeSegment(segments[3]),
      };
    }

    if (segments.length === 5 && segments[2] === 'sensors' && segments[4] === 'log') {
      return {
        page: 'sensor-log',
        factoryId,
        sensorId: decodeSegment(segments[3]),
      };
    }

    if (segments.length === 3 && segments[2] === 'employees') {
      return { page: 'employee-list', factoryId };
    }
  }

  return { page: 'not-found', path: pathOnly };
}

export function toHashPath(route: AppRoute): string {
  switch (route.page) {
    case 'factory-list':
      return '#/';
    case 'login':
      return route.returnTo
        ? `#/login?returnTo=${encodeURIComponent(route.returnTo)}`
        : '#/login';
    case 'register':
      return route.returnTo
        ? `#/register?returnTo=${encodeURIComponent(route.returnTo)}`
        : '#/register';
    case 'sale-records':
      return `#/factories/${encodeURIComponent(route.factoryId)}/sales`;
    case 'exchange-details':
      return `#/factories/${encodeURIComponent(route.factoryId)}/exchanges/${encodeURIComponent(route.exchangeId)}`;
    case 'sensor-list':
      return `#/factories/${encodeURIComponent(route.factoryId)}/sensors`;
    case 'sensor-details':
      return `#/factories/${encodeURIComponent(route.factoryId)}/sensors/${encodeURIComponent(route.sensorId)}`;
    case 'sensor-log':
      return `#/factories/${encodeURIComponent(route.factoryId)}/sensors/${encodeURIComponent(route.sensorId)}/log`;
    case 'employee-list':
      return `#/factories/${encodeURIComponent(route.factoryId)}/employees`;
    case 'not-found':
      return `#${route.path}`;
  }
}

export function factoryTabToRoute(factoryId: string, tab: FactoryTab): AppRoute {
  switch (tab) {
    case 'sales':
      return { page: 'sale-records', factoryId };
    case 'sensors':
      return { page: 'sensor-list', factoryId };
    case 'employees':
      return { page: 'employee-list', factoryId };
  }
}
