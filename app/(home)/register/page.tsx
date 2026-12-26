'use client';

import {useCallback} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {useTranslations} from 'next-intl';
import {UserPlus} from 'lucide-react';

import AuthLayout from '../_components/pages/auth-layout';
import RegisterForm from '../_components/pages/register-form';

const Register = () => {
  const router = useRouter();
  const t = useTranslations('homepage.auth.register');

  const handleRegisterSuccess = useCallback(() => {
    router.push('/login');
  }, [router]);

  return (
    <AuthLayout
      panelTitle={t('title')}
      panelSubtitle={t('subtitle')}
      formTitle={t('title')}
      formSubtitle={t('subtitle')}
      formIcon={<UserPlus className="w-7 h-7 text-primary-foreground" />}
      backLabel={t('backToHome')}
      footer={
        <p className="text-sm text-ecommerce-text-muted">
          {t('hasAccount')}{' '}
          <Link
            href="/login"
            className="text-primary font-semibold hover:text-primary/80 underline underline-offset-2 transition-colors"
          >
            {t('loginLink')}
          </Link>
        </p>
      }
    >
      <RegisterForm
        onRegisterSuccess={handleRegisterSuccess}
        idPrefix="page-register"
      />
    </AuthLayout>
  );
};

export default Register;
