import type {Metadata} from 'next';
import {getTranslations} from 'next-intl/server';
import {privatePageMetadata} from '../_lib/private-metadata';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('homepage.walletPage');
  return privatePageMetadata(t('title'));
}

export default function WalletLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
