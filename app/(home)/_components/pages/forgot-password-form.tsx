'use client';

import CONFIG from '@root/config';
import {useCallback, useState} from 'react';
import {CheckCircle2, Loader2} from 'lucide-react';
import {useTranslations} from 'next-intl';
import Link from 'next/link';

import {Button} from '@(home)/_components/ui/button';
import {Input} from '@(home)/_components/ui/input';
import {Label} from '@(home)/_components/ui/label';
import ForgotPassword from '@root/app/dashboard/(auth)/_types/User/ForgotPassword';
import ResultStatusEnum from '@root/app/types/enums/ResultStatusEnum';
import Result from '@root/app/types/Result';
import {INPUT_LIMITS} from '@(home)/_lib/input-limits';
import Fetch from '@root/utils/Fetch';

type ForgotPasswordFormProps = {
  idPrefix?: string;
  /** When provided, used instead of navigating to /login */
  onBackToLogin?: () => void;
};

function isForgotPasswordSuccess(response: Result<boolean> | null | undefined) {
  if (!response) return false;
  if (response.succeeded === true) return true;
  return response.status === ResultStatusEnum.Succeeded;
}

/**
 * Shared forgot-password form for page and popup flows.
 */
export default function ForgotPasswordForm({
  idPrefix = 'forgot-password',
  onBackToLogin,
}: Readonly<ForgotPasswordFormProps>) {
  const t = useTranslations('homepage.auth.forgotPassword');
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);

      if (!email.trim() || !email.includes('@')) {
        setError(t('errorEmail'));
        return;
      }

      setIsSubmitting(true);
      try {
        const config: RequestInit = {
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
        };
        const response = await Fetch.Post<Result<boolean>>(
          CONFIG.AUTH_BASE_PATH + '/forgotPassword',
          {email: email.trim()} as ForgotPassword,
          config,
        );

        if (isForgotPasswordSuccess(response)) {
          setIsSuccess(true);
        } else {
          setError(response?.message || t('errorGeneric'));
        }
      } catch (err: unknown) {
        const message =
          err && typeof err === 'object' && 'message' in err
            ? String((err as {message?: string}).message)
            : null;
        setError(message || t('errorGeneric'));
      } finally {
        setIsSubmitting(false);
      }
    },
    [email, t],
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
        <p className="text-ecommerce-text-muted text-sm mb-6">{t('checkEmail')}</p>
        {onBackToLogin ? (
          <Button
            onClick={onBackToLogin}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold h-11 rounded-md transition-colors">
            {t('backToLogin')}
          </Button>
        ) : (
          <Button
            asChild
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold h-11 rounded-md transition-colors">
            <Link href="/login">{t('backToLogin')}</Link>
          </Button>
        )}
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
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError(null);
          }}
          placeholder={t('emailPlaceholder')}
          className="h-11 rounded-md border-ecommerce-border bg-ecommerce-surface text-ecommerce-text-primary"
          autoComplete="email"
          disabled={isSubmitting}
          dir="ltr"
          maxLength={INPUT_LIMITS.userEmail}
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
        disabled={isSubmitting}>
        {isSubmitting ? (
          <span className="flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            {t('sending')}
          </span>
        ) : (
          t('submit')
        )}
      </Button>
    </form>
  );
}
