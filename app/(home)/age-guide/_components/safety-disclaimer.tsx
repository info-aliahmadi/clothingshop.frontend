'use client';

import {useTranslations} from 'next-intl';
import {ShieldAlert} from 'lucide-react';

export function SafetyDisclaimer() {
  const t = useTranslations('homepage.ageGuide');

  return (
    <aside className="flex gap-3 rounded-xl border border-amber-500/25 bg-amber-500/5 p-4 text-sm text-ecommerce-text-secondary">
      <ShieldAlert
        className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400"
        aria-hidden
      />
      <div className="space-y-1">
        <p className="font-medium text-ecommerce-text-primary">{t('disclaimerTitle')}</p>
        <p className="leading-relaxed text-ecommerce-text-muted">{t('disclaimerBody')}</p>
      </div>
    </aside>
  );
}
