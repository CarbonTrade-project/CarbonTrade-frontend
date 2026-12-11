import { useCallback, useEffect, useState } from 'react';
import {
  factoryTabToRoute,
  parseHashRoute,
  toHashPath,
  type AppRoute,
  type FactoryTab,
} from './navigation';

export interface FactoryNavigationController {
  readonly route: AppRoute;
  navigate: (nextRoute: AppRoute) => void;
  goToFactoryList: () => void;
  goToLogin: (returnTo?: string) => void;
  goToRegister: (returnTo?: string) => void;
  navigateToReturnPath: (returnTo?: string) => void;
  selectFactory: (factoryId: string) => void;
  openFactoryTab: (factoryId: string, tab: FactoryTab) => void;
  openExchangeDetails: (factoryId: string, exchangeId: string) => void;
  openSensorDetails: (factoryId: string, sensorId: string) => void;
  openSensorLog: (factoryId: string, sensorId: string) => void;
}

export function useFactoryNavigation(): FactoryNavigationController {
  const [route, setRoute] = useState<AppRoute>(() =>
    parseHashRoute(window.location.hash),
  );

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  const navigate = useCallback((nextRoute: AppRoute) => {
    const targetHash = toHashPath(nextRoute);
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    setRoute(nextRoute);
  }, []);

  const goToFactoryList = useCallback(() => {
    navigate({ page: 'factory-list' });
  }, [navigate]);

  const goToLogin = useCallback(
    (returnTo?: string) => {
      navigate(returnTo ? { page: 'login', returnTo } : { page: 'login' });
    },
    [navigate],
  );

  const goToRegister = useCallback(
    (returnTo?: string) => {
      navigate(
        returnTo ? { page: 'register', returnTo } : { page: 'register' },
      );
    },
    [navigate],
  );

  const navigateToReturnPath = useCallback(
    (returnTo?: string) => {
      if (returnTo && returnTo.startsWith('#/')) {
        navigate(parseHashRoute(returnTo));
        return;
      }
      if (returnTo && returnTo.startsWith('/')) {
        navigate(parseHashRoute(`#${returnTo}`));
        return;
      }
      navigate({ page: 'factory-list' });
    },
    [navigate],
  );

  const selectFactory = useCallback(
    (factoryId: string) => {
      navigate({ page: 'sale-records', factoryId });
    },
    [navigate],
  );

  const openFactoryTab = useCallback(
    (factoryId: string, tab: FactoryTab) => {
      navigate(factoryTabToRoute(factoryId, tab));
    },
    [navigate],
  );

  const openExchangeDetails = useCallback(
    (factoryId: string, exchangeId: string) => {
      navigate({ page: 'exchange-details', factoryId, exchangeId });
    },
    [navigate],
  );

  const openSensorDetails = useCallback(
    (factoryId: string, sensorId: string) => {
      navigate({ page: 'sensor-details', factoryId, sensorId });
    },
    [navigate],
  );

  const openSensorLog = useCallback(
    (factoryId: string, sensorId: string) => {
      navigate({ page: 'sensor-log', factoryId, sensorId });
    },
    [navigate],
  );

  return {
    route,
    navigate,
    goToFactoryList,
    goToLogin,
    goToRegister,
    navigateToReturnPath,
    selectFactory,
    openFactoryTab,
    openExchangeDetails,
    openSensorDetails,
    openSensorLog,
  };
}
