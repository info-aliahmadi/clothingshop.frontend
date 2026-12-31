'use client';

import MainCard from '@dashboard/_components/MainCard';
import {useTranslations} from 'next-intl';
import ShippingSettings from '../_components/ShippingSettings';

export default function ShippingSettingsPage() {
  const t = useTranslations('pages.shippingSettings');
  return <MainCard title={t('title')}><ShippingSettings /></MainCard>;
}
