import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  factoryTabToRoute,
  toHashPath,
  type AppRoute,
  type FactoryTab,
} from './navigation';

export interface FactoryNavigationController {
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
  const routerNavigate = useNavigate();

  const navigate = useCallback(
    (nextRoute: AppRoute) => {
      routerNavigate(toHashPath(nextRoute).slice(1));
    },
    [routerNavigate],
  );

  const goToFactoryList = useCallback(() => {
    routerNavigate('/');
  }, [routerNavigate]);

  const goToLogin = useCallback(
    (returnTo?: string) => {
      navigate(returnTo ? { page: 'login', returnTo } : { page: 'login' });
    },
    [navigate],
  );

  const goToRegister = useCallback(
    (returnTo?: string) => {
      navigate(returnTo ? { page: 'register', returnTo } : { page: 'register' });
    },
    [navigate],
  );

  const navigateToReturnPath = useCallback(
    (returnTo?: string) => {
      const path = returnTo?.startsWith('#') ? returnTo.slice(1) : returnTo;
      routerNavigate(path?.startsWith('/') ? path : '/');
    },
    [routerNavigate],
  );

  const selectFactory = useCallback(
    (factoryId: string) => navigate({ page: 'sale-records', factoryId }),
    [navigate],
  );

  const openFactoryTab = useCallback(
    (factoryId: string, tab: FactoryTab) =>
      navigate(factoryTabToRoute(factoryId, tab)),
    [navigate],
  );

  const openExchangeDetails = useCallback(
    (factoryId: string, exchangeId: string) =>
      navigate({ page: 'exchange-details', factoryId, exchangeId }),
    [navigate],
  );

  const openSensorDetails = useCallback(
    (factoryId: string, sensorId: string) =>
      navigate({ page: 'sensor-details', factoryId, sensorId }),
    [navigate],
  );

  const openSensorLog = useCallback(
    (factoryId: string, sensorId: string) =>
      navigate({ page: 'sensor-log', factoryId, sensorId }),
    [navigate],
  );

  return {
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
