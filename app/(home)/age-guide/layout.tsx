import type {Metadata} from 'next';
import {getTranslations} from 'next-intl/server';
import {buildPageMetadata} from '../_lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('homepage.ageGuide');
  return buildPageMetadata({
    title: t('title'),
    description: t('subtitle'),
    path: '/age-guide',
  });
}

export default function AgeGuideLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
