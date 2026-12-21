import { useState } from 'react';
import { useApiClient } from '../../api/apiClientContext';
import { getFactoryById, updateFactory } from '../../api/endpoints/factory.api';
import { useAsyncQuery } from '../../controller/useAsyncQuery';
import { useAuth } from '../../model/authContextDef';
import type { AuthUser } from '../../model/authTypes';
import type { FactorySummary, QueryState } from '../../model/types';

export interface ProfilePageControllerResult {
  readonly currentUser: AuthUser | null;
  readonly isLoading: boolean;
  readonly hasOwnedFactories: boolean;
}

export function useProfilePageController(): ProfilePageControllerResult {
  const { currentUser, isLoading } = useAuth();
  const hasOwnedFactories = Boolean(
    currentUser
    && currentUser.role === 'owner'
    && currentUser.ownedFactoryIds.length > 0,
  );

  return {
    currentUser,
    isLoading,
    hasOwnedFactories,
  };
}

export interface PersonalProfileControllerResult {
  readonly displayName: string;
  readonly jobTitle: string;
  readonly telephone: string;
  readonly currentPassword: string;
  readonly newPassword: string;
  readonly isSaving: boolean;
  readonly error: string | null;
  readonly savedMessage: string | null;
  setDisplayName: (value: string) => void;
  setJobTitle: (value: string) => void;
  setTelephone: (value: string) => void;
  setCurrentPassword: (value: string) => void;
  setNewPassword: (value: string) => void;
  submit: () => Promise<void>;
}

export function usePersonalProfileController(
  user: AuthUser,
): PersonalProfileControllerResult {
  const { updateProfile } = useAuth();
  const [displayName, setDisplayName] = useState(user.displayName);
  const [jobTitle, setJobTitle] = useState(user.jobTitle ?? '');
  const [telephone, setTelephone] = useState(user.telephone ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    setSavedMessage(null);

    const trimmedName = displayName.trim();
    if (!trimmedName) {
      setError('顯示名稱不可為空。');
      return;
    }

    if (newPassword.trim()) {
      if (newPassword.trim().length < 4) {
        setError('新密碼長度至少需要 4 個字元。');
        return;
      }
      if (!currentPassword) {
        setError('變更密碼時請輸入目前密碼。');
        return;
      }
    }

    setIsSaving(true);
    try {
      await updateProfile({
        displayName: trimmedName,
        jobTitle: jobTitle.trim(),
        telephone: telephone.trim(),
        ...(newPassword.trim()
          ? {
              currentPassword,
              newPassword: newPassword.trim(),
            }
          : {}),
      });
      setCurrentPassword('');
      setNewPassword('');
      setSavedMessage('個人資訊已更新。');
    } catch (err) {
      setError(err instanceof Error ? err.message : '更新個人資訊失敗。');
    } finally {
      setIsSaving(false);
    }
  };

  return {
    displayName,
    jobTitle,
    telephone,
    currentPassword,
    newPassword,
    isSaving,
    error,
    savedMessage,
    setDisplayName,
    setJobTitle,
    setTelephone,
    setCurrentPassword,
    setNewPassword,
    submit,
  };
}

export interface OwnedFactoryControllerResult {
  readonly activeFactoryId: string;
  readonly factoryQuery: QueryState<FactorySummary | null>;
  setSelectedId: (id: string) => void;
  refresh: () => void;
}

export function useOwnedFactoryController(
  factoryIds: readonly string[],
): OwnedFactoryControllerResult {
  const client = useApiClient();
  const [selectedId, setSelectedId] = useState(factoryIds[0] ?? '');
  const [refreshTick, setRefreshTick] = useState(0);
  const activeFactoryId = factoryIds.includes(selectedId)
    ? selectedId
    : factoryIds[0] ?? '';

  const factoryQuery = useAsyncQuery<FactorySummary | null>(
    client,
    `profile-factory:${activeFactoryId}:${refreshTick}`,
    async () => {
      if (!activeFactoryId) return { status: 'ready', data: null };
      const factory = await getFactoryById(client, activeFactoryId);
      return { status: 'ready', data: factory };
    },
  );

  return {
    activeFactoryId,
    factoryQuery,
    setSelectedId,
    refresh: () => setRefreshTick((t) => t + 1),
  };
}

export interface FactoryEditControllerResult {
  readonly name: string;
  readonly address: string;
  readonly purpose: string;
  readonly carbonBalance: string;
  readonly isSaving: boolean;
  readonly error: string | null;
  readonly savedMessage: string | null;
  setName: (value: string) => void;
  setAddress: (value: string) => void;
  setPurpose: (value: string) => void;
  setCarbonBalance: (value: string) => void;
  submit: () => Promise<void>;
}

export function useFactoryEditController(
  factory: FactorySummary,
  onSaved: () => void,
): FactoryEditControllerResult {
  const client = useApiClient();
  const [name, setName] = useState(factory.name);
  const [address, setAddress] = useState(factory.address ?? '');
  const [purpose, setPurpose] = useState(factory.purpose ?? '');
  const [carbonBalance, setCarbonBalance] = useState(String(factory.carbonBalance));
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    setSavedMessage(null);

    const parsedBalance = Number(carbonBalance);
    if (!name.trim()) {
      setError('工廠名稱不可為空。');
      return;
    }
    if (!address.trim()) {
      setError('工廠地址不可為空。');
      return;
    }
    if (!purpose.trim()) {
      setError('工廠用途不可為空。');
      return;
    }
    if (!Number.isFinite(parsedBalance) || parsedBalance < 0) {
      setError('請輸入有效的剩餘碳額度。');
      return;
    }

    setIsSaving(true);
    try {
      await updateFactory(client, factory.id, {
        name: name.trim(),
        address: address.trim(),
        purpose: purpose.trim(),
        carbonBalance: parsedBalance,
      });
      setSavedMessage('工廠資訊已更新。');
      window.dispatchEvent(new Event('carbontrade:factory-updated'));
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : '更新工廠資訊失敗。');
    } finally {
      setIsSaving(false);
    }
  };

  return {
    name,
    address,
    purpose,
    carbonBalance,
    isSaving,
    error,
    savedMessage,
    setName,
    setAddress,
    setPurpose,
    setCarbonBalance,
    submit,
  };
}
