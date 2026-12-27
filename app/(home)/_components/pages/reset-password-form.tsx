'use client';

import CONFIG from '@root/config';
import {useCallback, useState} from 'react';
import {CheckCircle2, Eye, EyeOff, Loader2} from 'lucide-react';
import {useTranslations} from 'next-intl';
import Link from 'next/link';

import {Button} from '@(home)/_components/ui/button';
import {Input} from '@(home)/_components/ui/input';
import {Label} from '@(home)/_components/ui/label';
import Fetch from '@root/utils/Fetch';
import {INPUT_LIMITS} from '@(home)/_lib/input-limits';

type ResetPasswordFormProps = {
  email: string;
  token: string;
  idPrefix?: string;
};

export default function ResetPasswordForm({
  email,
  token,
  idPrefix = 'reset-password',
}: Readonly<ResetPasswordFormProps>) {
  const t = useTranslations('homepage.auth.resetPassword');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);

      if (!password || password.length < 6) {
        setError(t('errorPassword'));
        return;
      }
      if (password !== confirmPassword) {
        setError(t('errorMismatch'));
        return;
      }
      if (!email || !token) {
        setError(t('errorInvalidLink'));
        return;
      }

      setIsSubmitting(true);
      try {
        const response = await Fetch.Post<AccountResult>(
          CONFIG.AUTH_BASE_PATH + '/resetPassword',
          {
            email,
            newPassword: password,
            confirmPassword,
            token,
          },
          {
            headers: {
              Accept: 'application/json',
              'Content-Type': 'application/json',
            },
          },
        );

        const ok =
          response?.succeeded === true ||
          response?.status === AccountStatusEnum.Succeeded;

        if (ok) {
          setIsSuccess(true);
          return;
        }

        setError(
          response?.errors?.[0] ||
            response?.message ||
            t('errorGeneric'),
        );
      } catch (err: unknown) {
        const message =
          err && typeof err === 'object' && 'errors' in err
            ? (err as AccountResult).errors?.[0]
            : err && typeof err === 'object' && 'message' in err
              ? String((err as {message?: string}).message)
              : null;
        setError(message || t('errorGeneric'));
      } finally {
        setIsSubmitting(false);
      }
    },
    [password, confirmPassword, email, token, t],
  );

  if (isSuccess) {
    return (
      <div className="text-center py-2">
        <div className="mx-auto flex items-center justify-center w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 mb-4">
          <CheckCircle2 className="w-8 h-8 text-green-600 dark:text-green-400" />
        </div>
        <p className="text-ecommerce-text-primary font-medium mb-2">
          {t('successMessage')}
        </p>
        <p className="text-ecommerce-text-muted text-sm mb-6">{t('successHint')}</p>
        <Button
          asChild
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold h-11 rounded-md transition-colors">
          <Link href="/login">{t('backToLogin')}</Link>
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="space-y-2">
        <Label
          htmlFor={`${idPrefix}-email`}
          className="text-sm font-medium text-ecommerce-text-secondary">
          {t('emailLabel')}
        </Label>
        <Input
          id={`${idPrefix}-email`}
          type="email"
          value={email}
          readOnly
          className="h-11 rounded-md border-ecommerce-border bg-ecommerce-surface text-ecommerce-text-primary opacity-80"
          dir="ltr"
        />
      </div>

      <div className="space-y-2">
        <Label
          htmlFor={`${idPrefix}-password`}
          className="text-sm font-medium text-ecommerce-text-secondary">
          {t('passwordLabel')}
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
            className="h-11 pe-10 rounded-md border-ecommerce-border bg-ecommerce-surface text-ecommerce-text-primary"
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
            aria-label={showPassword ? 'Hide password' : 'Show password'}>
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
          htmlFor={`${idPrefix}-confirm`}
          className="text-sm font-medium text-ecommerce-text-secondary">
          {t('confirmPasswordLabel')}
        </Label>
        <div className="relative">
          <Input
            id={`${idPrefix}-confirm`}
            type={showConfirmPassword ? 'text' : 'password'}
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (error) setError(null);
            }}
            placeholder={t('confirmPasswordPlaceholder')}
            className="h-11 pe-10 rounded-md border-ecommerce-border bg-ecommerce-surface text-ecommerce-text-primary"
            autoComplete="new-password"
            disabled={isSubmitting}
            dir="ltr"
            maxLength={INPUT_LIMITS.password}
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword((prev) => !prev)}
            className="absolute end-3 top-1/2 -translate-y-1/2 text-ecommerce-text-muted hover:text-ecommerce-text-secondary transition-colors"
            tabIndex={-1}
            aria-label={
              showConfirmPassword ? 'Hide password' : 'Show password'
            }>
            {showConfirmPassword ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {error ? (
        <p className="text-destructive text-sm" role="alert">
          {error}
        </p>
      ) : null}

      <Button
        type="submit"
        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold h-11 rounded-md transition-colors"
        disabled={isSubmitting}>
        {isSubmitting ? (
          <span className="flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            {t('submitting')}
          </span>
        ) : (
          t('submit')
        )}
      </Button>
    </form>
  );
}
