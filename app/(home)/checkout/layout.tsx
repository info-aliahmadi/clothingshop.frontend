import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { privatePageMetadata } from '../_lib/private-metadata';

// ── Dynamic metadata ──────────────────────────────────
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('homepage.checkout');
  return privatePageMetadata(t('title'));
}

export default function CheckoutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}