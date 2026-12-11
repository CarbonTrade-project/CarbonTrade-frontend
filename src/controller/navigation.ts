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

export function toHashPath(route: AppRoute): string {
  let path: string;
  switch (route.page) {
    case 'factory-list':
      path = '/';
      break;
    case 'login':
    case 'register': {
      const basePath = route.page === 'login' ? '/login' : '/register';
      path = route.returnTo
        ? `${basePath}?returnTo=${encodeURIComponent(route.returnTo)}`
        : basePath;
      break;
    }
    case 'sale-records':
      path = `/factories/${encodeURIComponent(route.factoryId)}/sales`;
      break;
    case 'exchange-details':
      path = `/factories/${encodeURIComponent(route.factoryId)}/exchanges/${encodeURIComponent(route.exchangeId)}`;
      break;
    case 'sensor-list':
      path = `/factories/${encodeURIComponent(route.factoryId)}/sensors`;
      break;
    case 'sensor-details':
      path = `/factories/${encodeURIComponent(route.factoryId)}/sensors/${encodeURIComponent(route.sensorId)}`;
      break;
    case 'sensor-log':
      path = `/factories/${encodeURIComponent(route.factoryId)}/sensors/${encodeURIComponent(route.sensorId)}/log`;
      break;
    case 'employee-list':
      path = `/factories/${encodeURIComponent(route.factoryId)}/employees`;
      break;
    case 'not-found':
      path = route.path;
      break;
  }
  return `#${path}`;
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
