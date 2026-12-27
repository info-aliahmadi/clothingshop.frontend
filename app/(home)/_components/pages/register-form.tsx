'use client';

import CONFIG from '@root/config';
import {useState, useCallback} from 'react';
import {signIn} from 'next-auth/react';
import {Eye, EyeOff, Loader2, Mail, User} from 'lucide-react';
import {Button} from '@(home)/_components/ui/button';
import {Input} from '@(home)/_components/ui/input';
import {Label} from '@(home)/_components/ui/label';
import {PhoneInput} from '@(home)/_components/shared/phone-input';
import {INPUT_LIMITS} from '@(home)/_lib/input-limits';
import {useTranslations} from 'next-intl';
import {toast} from 'sonner';
import Fetch from '@root/utils/Fetch';

const inputClassName =
  'h-11 border-ecommerce-border bg-ecommerce-surface text-ecommerce-text-primary rounded-md';

interface RegisterFormProps {
  onRegisterSuccess?: () => void;
  onError?: (msg: string) => void;
  idPrefix?: string;
}

export default function RegisterForm({
  onRegisterSuccess,
  onError,
  idPrefix = 'register',
}: Readonly<RegisterFormProps>) {
  const t = useTranslations('homepage.auth.register');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleError = useCallback(
    (msg: string) => {
      setError(msg);
      onError?.(msg);
    },
    [onError],
  );

  const resetForm = useCallback(() => {
    setName('');
    setEmail('');
    setPassword('');
    setPhoneNumber('');
    setIsSubmitting(false);
    setError(null);
  }, []);

  const validate = useCallback((): boolean => {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPassword = password;
    const digits = phoneNumber.trim().replace(/\D/g, '');

    if (!trimmedName || trimmedName.length < 2) {
      handleError(t('errorName'));
      return false;
    }

    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      handleError(t('errorEmail'));
      return false;
    }

    if (!trimmedPassword || trimmedPassword.length < 6) {
      handleError(t('errorPassword'));
      return false;
    }

    // Phone is optional; validate only when provided
    if (digits.length > 0 && digits.length < 10) {
      handleError(t('errorPhone'));
      return false;
    }

    return true;
  }, [name, email, password, phoneNumber, t, handleError]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);

      if (!validate()) return;

      setIsSubmitting(true);

      try {
        const config: RequestInit = {
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
        };
        const trimmedPhone = phoneNumber.trim();
        const registerModel: RegisterModel = {
          name: name.trim(),
          email: email.trim(),
          password: password,
          phoneNumber: trimmedPhone,
        };
        const response = await Fetch.Post<AccountResult>(
          CONFIG.AUTH_BASE_PATH + '/register',
          registerModel,
          config,
        );

        if (!response.succeeded) {
          handleError(response.message || t('errorGeneric'));
          return;
        }

        const username = trimmedPhone || email.trim();
        const result = await signIn('credentials', {
          redirect: false,
          username,
          password: password,
        });

        if (result?.error) {
          toast.success(t('successRegistered'));
          resetForm();
          onRegisterSuccess?.();
          return;
        }

        toast.success(t('success'));
        resetForm();
        onRegisterSuccess?.();
      } catch (err: unknown) {
        const message =
          err && typeof err === 'object' && 'message' in err
            ? String((err as {message?: string}).message)
            : null;
        handleError(message || t('errorGeneric'));
      } finally {
        setIsSubmitting(false);
      }
    },
    [
      name,
      email,
      password,
      phoneNumber,
      validate,
      t,
      handleError,
      resetForm,
      onRegisterSuccess,
    ],
  );

  return (
    <div>
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="space-y-2">
          <Label
            htmlFor={`${idPrefix}-name`}
            className="text-sm font-medium text-ecommerce-text-secondary"
          >
            {t('name')}
          </Label>
          <div className="relative">
            <Input
              id={`${idPrefix}-name`}
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              placeholder={t('namePlaceholder')}
              className={`${inputClassName} pe-10 px-10`}
              autoComplete="name"
              disabled={isSubmitting}
              maxLength={INPUT_LIMITS.userName}
            />
            <div className="absolute end-3 top-1/2 -translate-y-1/2 text-ecommerce-text-muted pointer-events-none">
              <User className="w-4 h-4" />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Label
            htmlFor={`${idPrefix}-email`}
            className="text-sm font-medium text-ecommerce-text-secondary"
          >
            {t('email')}
          </Label>
          <div className="relative">
            <Input
              id={`${idPrefix}-email`}
              type="email"
              inputMode="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError(null);
              }}
              placeholder={t('emailPlaceholder')}
              className={`${inputClassName} pe-10 px-10`}
              autoComplete="email"
              disabled={isSubmitting}
              dir="ltr"
              maxLength={INPUT_LIMITS.userEmail}
            />
            <div className="absolute end-3 top-1/2 -translate-y-1/2 text-ecommerce-text-muted pointer-events-none">
              <Mail className="w-4 h-4" />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Label
            htmlFor={`${idPrefix}-password`}
            className="text-sm font-medium text-ecommerce-text-secondary"
          >
            {t('password')}{' '}
            <span className="text-ecommerce-text-muted font-normal text-xs">
              ({t('passwordPlaceholder')})
            </span>
          </Label>
          <div className="relative">
            <Input
              id={`${idPrefix}-password`}
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(null);
              }}
              placeholder={t('passwordPlaceholder')}
              className={`${inputClassName} px-10`}
              autoComplete="new-password"
              disabled={isSubmitting}
              dir="ltr"
              maxLength={INPUT_LIMITS.password}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute end-3 top-1/2 -translate-y-1/2 text-ecommerce-text-muted hover:text-ecommerce-text-secondary transition-colors"
              tabIndex={-1}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <Label
            htmlFor={`${idPrefix}-phone`}
            className="text-sm font-medium text-ecommerce-text-secondary"
          >
            {t('phone')}{' '}
            <span className="text-ecommerce-text-muted font-normal text-xs">
              ({t('optional')})
            </span>
          </Label>
          <PhoneInput
            id={`${idPrefix}-phone`}
            value={phoneNumber}
            onChange={(v) => {
              setPhoneNumber(v);
              if (error) setError(null);
            }}
            placeholder={t('phonePlaceholder')}
            disabled={isSubmitting}
            maxLength={INPUT_LIMITS.phone}
          />
        </div>

        {error ? (
          <p className="text-destructive text-sm" role="alert">
            {error}
          </p>
        ) : null}

        <Button
          type="submit"
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold h-11 rounded-md transition-colors"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <span className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              {t('registering')}
            </span>
          ) : (
            t('submit')
          )}
        </Button>
      </form>
    </div>
  );
}
