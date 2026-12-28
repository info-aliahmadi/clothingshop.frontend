'use client';

import {useTranslations} from 'next-intl';
import {ChevronLeft, ChevronRight} from 'lucide-react';
import {Button} from '@(home)/_components/ui/button';
import {PaymentForm} from './types';
import {PaymentMethodSummary} from './payment-method-summary';

interface PaymentStepProps {
  isRTL: boolean;
  payment: PaymentForm;
  onBack: () => void;
  onContinue: () => void;
}

export function PaymentStep({isRTL, payment, onBack, onContinue}: Readonly<PaymentStepProps>) {
  const t = useTranslations('homepage.paymentPage');
  return <div className="space-y-6">
    <PaymentMethodSummary method={payment.method} />
    <p className="text-sm text-ecommerce-text-muted">{t('securePayment')}</p>
    {/* Navigation buttons */}
    <div className="flex flex-col sm:flex-row gap-3">
      <Button
        variant="outline"
        onClick={onBack}
        className="flex-1 h-12 rounded-xl font-semibold text-sm gap-2 border-ecommerce-border text-ecommerce-text-primary hover:bg-ecommerce-surface-hover"
      >
        {isRTL ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        {t('step1')}
      </Button>
      <Button
        disabled={payment.method == null}
        onClick={onContinue}
        className="flex-1 h-12 bg-ecommerce-red hover:bg-ecommerce-red/90 text-white rounded-xl font-semibold text-sm gap-2 transition-all hover:scale-[1.01] active:scale-95"
      >
        {t('step3')}
        {isRTL ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
      </Button>
    </div>
  </div>
}
