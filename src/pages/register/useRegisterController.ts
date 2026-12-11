import { useState } from 'react';
import { useAsyncQuery } from '../../controller/useAsyncQuery';
import { useAuth } from '../../model/authContextDef';
import type { UserRole } from '../../model/authTypes';
import { useQueryService } from '../../model/queryServiceContext';
import type { CreateFactoryInput, FactorySummary } from '../../model/types';

export interface RegisterControllerResult {
  readonly username: string;
  readonly displayName: string;
  readonly password: string;
  readonly role: UserRole;
  readonly ownedFactoryId: string;
  readonly jobTitle: string;
  readonly telephone: string;
  readonly factoryQuery: string;
  readonly newFactoryName: string;
  readonly newFactoryAddress: string;
  readonly isCreatingFactory: boolean;
  setFactoryQuery: (value: string) => void;
  setNewFactoryName: (value: string) => void;
  setNewFactoryAddress: (value: string) => void;
  createFactory: () => Promise<void>;
  readonly factories: readonly FactorySummary[];
  readonly error: string | null;
  readonly isSubmitting: boolean;
  setUsername: (value: string) => void;
  setDisplayName: (value: string) => void;
  setPassword: (value: string) => void;
  setRole: (value: UserRole) => void;
  setOwnedFactoryId: (value: string) => void;
  setJobTitle: (value: string) => void;
  setTelephone: (value: string) => void;
  submit: () => Promise<void>;
}

export function useRegisterController(
  onSuccess: () => void,
): RegisterControllerResult {
  const { register } = useAuth();
  const queryService = useQueryService();

  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('owner');
  const [ownedFactoryId, setOwnedFactoryId] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [telephone, setTelephone] = useState('');
  const [factoryQuery, setFactoryQuery] = useState('');
  const [newFactoryName, setNewFactoryName] = useState('');
  const [newFactoryAddress, setNewFactoryAddress] = useState('');
  const [createdFactories, setCreatedFactories] = useState<FactorySummary[]>([]);
  const [isCreatingFactory, setIsCreatingFactory] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const factoriesQuery = useAsyncQuery<readonly FactorySummary[]>(
    queryService,
    'register-factories',
    async () => {
      const factories = await queryService.listFactories();
      return { status: 'ready', data: factories };
    },
  );

  const factories =
    factoriesQuery.status === 'ready' ? factoriesQuery.data : [];
  const allFactories = [...factories, ...createdFactories];

  const effectiveOwnedFactoryId =
    ownedFactoryId !== ''
      ? ownedFactoryId
      : '';

  const createFactory = async () => {
    setError(null);
    setIsCreatingFactory(true);
    try {
      const created = await queryService.createFactory({
        name: newFactoryName,
        address: newFactoryAddress,
      } satisfies CreateFactoryInput);
      setCreatedFactories((items) => [...items, created]);
      setOwnedFactoryId(created.id);
      setFactoryQuery('');
      setNewFactoryName('');
      setNewFactoryAddress('');
    } catch (err) {
      setError(err instanceof Error ? err.message : '新增工廠失敗。');
    } finally {
      setIsCreatingFactory(false);
    }
  };

  const submit = async () => {
    setError(null);
    setIsSubmitting(true);
    try {
      await register({
        username,
        displayName,
        password,
        role,
        ownedFactoryId: role === 'owner' ? effectiveOwnedFactoryId : undefined,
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
    ownedFactoryId: effectiveOwnedFactoryId,
    jobTitle,
    telephone,
    factories: allFactories,
    factoryQuery,
    newFactoryName,
    newFactoryAddress,
    isCreatingFactory,
    setFactoryQuery,
    setNewFactoryName,
    setNewFactoryAddress,
    createFactory,
    error,
    isSubmitting,
    setUsername,
    setDisplayName,
    setPassword,
    setRole,
    setOwnedFactoryId,
    setJobTitle,
    setTelephone,
    submit,
  };
}
