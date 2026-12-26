import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { buildPageMetadata } from '../_lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('homepage.giftFinder');
  return buildPageMetadata({
    title: t('title'),
    description: t('subtitle'),
    path: '/gift-finder',
  });
}

export default function GiftFinderLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
