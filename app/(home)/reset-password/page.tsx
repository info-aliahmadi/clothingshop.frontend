'use client';

import Link from 'next/link';
import {Suspense} from 'react';
import {useSearchParams} from 'next/navigation';
import {useTranslations} from 'next-intl';
import {KeyRound} from 'lucide-react';

import AuthLayout from '../_components/pages/auth-layout';
import ResetPasswordForm from '../_components/pages/reset-password-form';
import {Button} from '../_components/ui/button';

function ResetPasswordContent() {
  const t = useTranslations('homepage.auth.resetPassword');
  const searchParams = useSearchParams();
  const email = searchParams.get('email')?.trim() || '';
  const token = searchParams.get('token')?.trim() || '';
  const hasValidLink = Boolean(email && token);

  return (
    <AuthLayout
      panelTitle={t('title')}
      panelSubtitle={t('subtitle')}
      formTitle={t('title')}
      formSubtitle={hasValidLink ? t('subtitle') : t('errorInvalidLink')}
      formIcon={<KeyRound className="w-7 h-7 text-primary-foreground" />}
      backHref="/login"
      backLabel={t('backToLogin')}
      footer={
        <p className="text-sm text-ecommerce-text-muted">
          {t('rememberPassword')}{' '}
          <Link
            href="/login"
            className="text-primary font-semibold hover:text-primary/80 underline underline-offset-2 transition-colors">
            {t('loginLink')}
          </Link>
        </p>
      }>
      {hasValidLink ? (
        <ResetPasswordForm email={email} token={token} idPrefix="page-reset" />
      ) : (
        <div className="space-y-4">
          <p className="text-destructive text-sm" role="alert">
            {t('errorInvalidLink')}
          </p>
          <Button
            asChild
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold h-11 rounded-md transition-colors">
            <Link href="/forgot-password">{t('requestNewLink')}</Link>
          </Button>
        </div>
      )}
    </AuthLayout>
  );
}

const ResetPasswordPage = () => {
  return (
    <Suspense fallback={null}>
      <ResetPasswordContent />
    </Suspense>
  );
};

export default ResetPasswordPage;
