import { useEffect, useRef, useState } from 'react';
import { useApiClient } from '../../api/apiClientContext';
import { searchFactoriesByName } from '../../api/endpoints/factory.api';
import { useAuth } from '../../model/authContextDef';
import type { UserRole } from '../../model/authTypes';
import type { CreateFactoryInput, FactorySummary } from '../../model/types';

export type RegisterFactoryMode = 'search' | 'create';

const SEARCH_DEBOUNCE_MS = 400;

export interface RegisterControllerResult {
  readonly username: string;
  readonly displayName: string;
  readonly password: string;
  readonly role: UserRole;
  readonly ownedFactoryId: string;
  readonly selectedFactory: FactorySummary | null;
  readonly jobTitle: string;
  readonly telephone: string;
  readonly factoryMode: RegisterFactoryMode;
  readonly factoryQuery: string;
  readonly factorySearchResults: readonly FactorySummary[];
  readonly isSearchingFactories: boolean;
  readonly hasSearchedFactory: boolean;
  readonly factorySearchError: string | null;
  readonly newFactoryId: string;
  readonly newFactoryName: string;
  readonly newFactoryAddress: string;
  readonly newFactoryPurpose: string;
  readonly newFactoryCarbonBalance: string;
  readonly error: string | null;
  readonly isSubmitting: boolean;
  readonly canSubmit: boolean;
  setUsername: (value: string) => void;
  setDisplayName: (value: string) => void;
  setPassword: (value: string) => void;
  setRole: (value: UserRole) => void;
  selectFactory: (factory: FactorySummary) => void;
  setJobTitle: (value: string) => void;
  setTelephone: (value: string) => void;
  setFactoryQuery: (value: string) => void;
  switchToCreateFactory: () => void;
  switchToSearchFactory: () => void;
  setNewFactoryId: (value: string) => void;
  setNewFactoryName: (value: string) => void;
  setNewFactoryAddress: (value: string) => void;
  setNewFactoryPurpose: (value: string) => void;
  setNewFactoryCarbonBalance: (value: string) => void;
  submit: () => Promise<void>;
}

export function useRegisterController(
  onSuccess: () => void,
): RegisterControllerResult {
  const { register } = useAuth();
  const client = useApiClient();

  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('owner');
  const [selectedFactory, setSelectedFactory] = useState<FactorySummary | null>(null);
  const [jobTitle, setJobTitle] = useState('');
  const [telephone, setTelephone] = useState('');

  const [factoryMode, setFactoryMode] = useState<RegisterFactoryMode>('search');
  const [factoryQuery, setFactoryQueryState] = useState('');
  const [factorySearchResults, setFactorySearchResults] = useState<readonly FactorySummary[]>([]);
  const [isSearchingFactories, setIsSearchingFactories] = useState(false);
  const [hasSearchedFactory, setHasSearchedFactory] = useState(false);
  const [factorySearchError, setFactorySearchError] = useState<string | null>(null);

  const [newFactoryId, setNewFactoryId] = useState('');
  const [newFactoryName, setNewFactoryName] = useState('');
  const [newFactoryAddress, setNewFactoryAddress] = useState('');
  const [newFactoryPurpose, setNewFactoryPurpose] = useState('');
  const [newFactoryCarbonBalance, setNewFactoryCarbonBalance] = useState('0');

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const searchSequenceRef = useRef(0);

  const setFactoryQuery = (value: string) => {
    setFactoryQueryState(value);
    setFactorySearchError(null);
    if (!value.trim()) {
      searchSequenceRef.current += 1;
      setFactorySearchResults([]);
      setIsSearchingFactories(false);
      setHasSearchedFactory(false);
      return;
    }
    setIsSearchingFactories(true);
    setHasSearchedFactory(false);
  };

  useEffect(() => {
    if (role !== 'owner' || factoryMode !== 'search') {
      return;
    }
    const trimmed = factoryQuery.trim();
    if (!trimmed) {
      return;
    }

    const requestId = ++searchSequenceRef.current;
    const timer = window.setTimeout(() => {
      void searchFactoriesByName(client, trimmed)
        .then((results) => {
          if (searchSequenceRef.current !== requestId) return;
          setFactorySearchResults(results);
          setFactorySearchError(null);
          setHasSearchedFactory(true);
        })
        .catch((err: unknown) => {
          if (searchSequenceRef.current !== requestId) return;
          setFactorySearchResults([]);
          setFactorySearchError(
            err instanceof Error ? err.message : '搜尋工廠失敗，請稍後再試。',
          );
          setHasSearchedFactory(true);
        })
        .finally(() => {
          if (searchSequenceRef.current !== requestId) return;
          setIsSearchingFactories(false);
        });
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [client, factoryMode, factoryQuery, role]);

  const selectFactory = (factory: FactorySummary) => {
    setSelectedFactory(factory);
    setError(null);
  };

  const switchToCreateFactory = () => {
    setError(null);
    setSelectedFactory(null);
    setFactoryMode('create');
    if (!newFactoryName.trim() && factoryQuery.trim()) {
      setNewFactoryName(factoryQuery.trim());
    }
  };

  const switchToSearchFactory = () => {
    setError(null);
    setFactoryMode('search');
  };

  const ownedFactoryId = selectedFactory?.id ?? '';

  const parsedCarbonBalance = Number(newFactoryCarbonBalance);
  const isNewFactoryValid =
    newFactoryId.trim().length > 0
    && newFactoryId.trim().length <= 10
    && newFactoryName.trim().length > 0
    && newFactoryAddress.trim().length > 0
    && newFactoryPurpose.trim().length > 0
    && newFactoryCarbonBalance.trim().length > 0
    && Number.isFinite(parsedCarbonBalance)
    && parsedCarbonBalance >= 0;

  const canSubmit =
    role !== 'owner'
    || (factoryMode === 'search' ? ownedFactoryId.length > 0 : isNewFactoryValid);

  const submit = async () => {
    setError(null);

    let newFactory: CreateFactoryInput | undefined;
    if (role === 'owner' && factoryMode === 'search' && !ownedFactoryId) {
      setError('廠區負責人必須先選擇現有工廠，或切換建立新工廠。');
      return;
    }

    if (role === 'owner' && factoryMode === 'create') {
      if (!isNewFactoryValid) {
        setError('請完整填寫工廠編號（最多 10 字元）、名稱、地址、用途與有效的剩餘碳額度。');
        return;
      }

      newFactory = {
        id: newFactoryId.trim(),
        name: newFactoryName.trim(),
        address: newFactoryAddress.trim(),
        purpose: newFactoryPurpose.trim(),
        carbonBalance: parsedCarbonBalance,
      };
    }

    setIsSubmitting(true);
    try {
      await register({
        username,
        displayName,
        password,
        role,
        ownedFactoryId:
          role === 'owner' && factoryMode === 'search' && ownedFactoryId
            ? ownedFactoryId
            : undefined,
        newFactory,
        jobTitle: role === 'employee' ? jobTitle : undefined,
        telephone: role === 'employee' ? telephone : undefined,
      });
      onSuccess();
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : '無法建立帳戶，請稍後再試。',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    username,
    displayName,
    password,
    role,
    ownedFactoryId,
    selectedFactory,
    jobTitle,
    telephone,
    factoryMode,
    factoryQuery,
    factorySearchResults,
    isSearchingFactories,
    hasSearchedFactory,
    factorySearchError,
    newFactoryId,
    newFactoryName,
    newFactoryAddress,
    newFactoryPurpose,
    newFactoryCarbonBalance,
    error,
    isSubmitting,
    canSubmit,
    setUsername,
    setDisplayName,
    setPassword,
    setRole,
    selectFactory,
    setJobTitle,
    setTelephone,
    setFactoryQuery,
    switchToCreateFactory,
    switchToSearchFactory,
    setNewFactoryId,
    setNewFactoryName,
    setNewFactoryAddress,
    setNewFactoryPurpose,
    setNewFactoryCarbonBalance,
    submit,
  };
}
