'use client';

import {useCallback, useEffect} from 'react';
import Link from 'next/link';
import {useRouter, useSearchParams} from 'next/navigation';
import {useTranslations} from 'next-intl';
import {Lock} from 'lucide-react';
import {useSession} from 'next-auth/react';

import CONFIG from '@root/config';
import AuthLayout from '../_components/pages/auth-layout';
import LoginForm from '../_components/pages/login-form';

const Login = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {data: session, status} = useSession();
  const t = useTranslations('homepage.auth.login');

  const callbackUrl = searchParams.get('callbackUrl') || '/';

  const handleLoginSuccess = useCallback(() => {
    // Redirect handled by useEffect
  }, []);

  const handleForgotPassword = useCallback(() => {
    router.push('/forgot-password');
  }, [router]);

  useEffect(() => {
    // Require a live backend JWT — next-auth cookie alone can outlive the API token.
    if (
      status === 'authenticated' &&
      session?.user?.roles &&
      session.accessToken &&
      !session.error
    ) {
      const hasAdminRole = session.user.roles.some((role) =>
        CONFIG.ADMIN_ROLES.includes(role),
      );

      // Admins always go to the dashboard; ignore callbackUrl
      if (hasAdminRole) {
        router.push('/dashboard');
      } else if (callbackUrl && callbackUrl !== '/') {
        router.push(callbackUrl);
      } else {
        router.push('/profile');
      }
      router.refresh();
    }
  }, [status, session, callbackUrl, router]);

  return (
    <AuthLayout
      panelTitle={t('title')}
      panelSubtitle={t('subtitle')}
      formTitle={t('welcomeBack')}
      formSubtitle={t('subtitle')}
      formIcon={<Lock className="w-7 h-7 text-primary-foreground" />}
      backLabel={t('backToHome')}
      footer={
        <p className="text-sm text-ecommerce-text-muted">
          {t('noAccount')}{' '}
          <Link
            href="/register"
            className="text-primary font-semibold hover:text-primary/80 underline underline-offset-2 transition-colors"
          >
            {t('registerLink')}
          </Link>
        </p>
      }
    >
      <LoginForm
        onLoginSuccess={handleLoginSuccess}
        onForgotPassword={handleForgotPassword}
        idPrefix="page-login"
        initialError={searchParams.get('error')}
      />
    </AuthLayout>
  );
};

export default Login;
