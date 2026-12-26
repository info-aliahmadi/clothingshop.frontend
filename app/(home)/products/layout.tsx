import type {Metadata} from 'next';
import {getTranslations} from 'next-intl/server';
import {buildPageMetadata} from '../_lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('homepage.shopPage');
  return buildPageMetadata({
    title: t('title'),
    description: t('subtitle'),
    path: '/products',
  });
}

export default function ProductsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
