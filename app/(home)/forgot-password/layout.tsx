import type {Metadata} from 'next';
import {getTranslations} from 'next-intl/server';
import {privatePageMetadata} from '../_lib/private-metadata';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('homepage.auth.forgotPassword');
  return privatePageMetadata(t('pageTitle'));
}

export default function ForgotPasswordLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
