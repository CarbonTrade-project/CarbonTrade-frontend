import { useState } from 'react';
import { useAuth } from '../../model/authContextDef';

export interface LoginControllerResult {
  readonly username: string;
  readonly password: string;
  readonly error: string | null;
  readonly isSubmitting: boolean;
  setUsername: (value: string) => void;
  setPassword: (value: string) => void;
  submit: () => Promise<void>;
}

export function useLoginController(
  onSuccess: () => void,
): LoginControllerResult {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submit = async () => {
    setError(null);
    setIsSubmitting(true);
    try {
      await login({ username, password });
      onSuccess();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Unable to sign in. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    username,
    password,
    error,
    isSubmitting,
    setUsername,
    setPassword,
    submit,
  };
}
