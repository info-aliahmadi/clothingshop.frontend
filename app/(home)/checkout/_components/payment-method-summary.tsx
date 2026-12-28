import {useTranslations} from 'next-intl';
import {CreditCard} from 'lucide-react';
import PaymentMethod, {paymentMethodLabelKeys} from '@root/app/types/enums/PaymentMethod';

// Checkout sets the method. Both steps display it without offering a choice.
export function PaymentMethodSummary({method}: {method: PaymentMethod | null}) {
  const t = useTranslations();
  const key = method == null ? undefined : paymentMethodLabelKeys[method];

  return (
    <section>
      <h4 className="mb-3 text-sm font-bold text-ecommerce-text-primary">
        {t('homepage.paymentPage.paymentMethod')}
      </h4>
      <div className="flex items-center gap-3 rounded-xl border border-ecommerce-border bg-ecommerce-surface-hover p-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-ecommerce-red/10">
          <CreditCard aria-hidden size={16} className="text-ecommerce-red" />
        </span>
        <span className="text-sm font-medium text-ecommerce-text-primary">
          {key ? t(key) : t('homepage.paymentPage.gatewayUnavailable')}
        </span>
      </div>
    </section>
  );
}
