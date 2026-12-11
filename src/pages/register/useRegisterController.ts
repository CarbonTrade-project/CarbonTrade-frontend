import { useState } from 'react';
import { useAsyncQuery } from '../../controller/useAsyncQuery';
import { useAuth } from '../../model/authContextDef';
import type { UserRole } from '../../model/authTypes';
import { useQueryService } from '../../model/queryServiceContext';
import type { FactorySummary } from '../../model/types';

export interface RegisterControllerResult {
  readonly username: string;
  readonly displayName: string;
  readonly password: string;
  readonly role: UserRole;
  readonly ownedFactoryId: string;
  readonly jobTitle: string;
  readonly telephone: string;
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

  const effectiveOwnedFactoryId =
    ownedFactoryId !== ''
      ? ownedFactoryId
      : factories.length > 0
        ? factories[0].id
        : '';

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
          : 'Unable to create account. Please try again.',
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
    factories,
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
