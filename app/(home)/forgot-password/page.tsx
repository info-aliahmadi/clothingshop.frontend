'use client';

import Link from 'next/link';
import {useTranslations} from 'next-intl';
import {KeyRound} from 'lucide-react';

import AuthLayout from '../_components/pages/auth-layout';
import ForgotPasswordForm from '../_components/pages/forgot-password-form';

const ForgotPasswordPage = () => {
  const t = useTranslations('homepage.auth.forgotPassword');

  return (
    <AuthLayout
      panelTitle={t('title')}
      panelSubtitle={t('subtitle')}
      formTitle={t('title')}
      formSubtitle={t('subtitle')}
      formIcon={<KeyRound className="w-7 h-7 text-primary-foreground" />}
      backHref="/login"
      backLabel={t('backToLogin')}
      footer={
        <p className="text-sm text-ecommerce-text-muted">
          {t('rememberPassword')}{' '}
          <Link
            href="/login"
            className="text-primary font-semibold hover:text-primary/80 underline underline-offset-2 transition-colors"
          >
            {t('loginLink')}
          </Link>
        </p>
      }
    >
      <ForgotPasswordForm idPrefix="page-forgot" />
    </AuthLayout>
  );
};

export default ForgotPasswordPage;
