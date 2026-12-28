'use client';

import {confirmFunding, fundingFailure} from '../../funding-callback';
import {useEffect, useRef} from 'react';
import {useRouter, useSearchParams} from 'next/navigation';
import {useSession} from 'next-auth/react';
import {useTranslations} from 'next-intl';
import {Loader2} from 'lucide-react';
import MyOrderService from '@(home)/_services/MyOrderService';
import {useCheckoutPersistStore} from '@(home)/_lib/store';
import {useClearCart} from '@(home)/_hooks/use-cart-queries';

export default function PaypalCallbackPage() {
  const t = useTranslations('homepage.paymentPage');
  const router = useRouter();
  const params = useSearchParams();
  const {data: session, status} = useSession();
  const clearCart = useClearCart();
  const clearCheckout = useCheckoutPersistStore(s => s.clearCheckoutPersist);
  const started = useRef(false);

  useEffect(() => {
    // The token identifies the PayPal order. Only server-side verification establishes payment.
    const id = params.get('token');
    const kind = params.get('purpose');
    const failed = fundingFailure(kind);
    if (kind !== null && kind !== 'creditTopUp' && kind !== 'giftCard') {
      router.replace(failed);
      return;
    }
    // PayPal can include an order token on cancellation. Never submit it for capture.
    if (params.has('cancelled') || !id || !/^[A-Z0-9]{1,30}$/.test(id)) {
      router.replace(failed);
      return;
    }
    if (status === 'unauthenticated') {
      // Preserve the pending order across login without forwarding arbitrary query parameters.
      const callback = '/payment/paypal/callback?token=' + id + (kind ? '&purpose=' + kind : '');
      router.replace('/login?callbackUrl=' + encodeURIComponent(callback));
      return;
    }
    if (!session?.user?.accessToken || started.current) return;
    // Prevent repeat submissions on rerender. Server-side idempotency also covers full reloads.
    started.current = true;
    const service = new MyOrderService(session.user.accessToken);
    // Funding never changes the shopping cart or checkout draft.
    if (kind) {
      confirmFunding(service, kind, id, 'OK').then(url => router.replace(url)).catch(() => router.replace(failed));
      return;
    }
    service.confirmOrder({authority: id, status: 'OK'})
      .then(result => {
        if (!result.succeeded || !result.data) {
          router.replace(failed);
          return;
        }
        // Keep the cart available for retry until the backend confirms settlement.
        clearCart.mutate();
        clearCheckout();
        const query = new URLSearchParams({
          paymentResult: 'success', tracking: result.data.paymentTrackingCode ?? '',
          orderId: String(result.data.orderId),
        });
        router.replace('/checkout?' + query.toString());
      }).catch(() => router.replace(failed));
  }, [params, session, status, router, clearCart, clearCheckout]);

  return <main className="flex min-h-screen items-center justify-center gap-3">
    <Loader2 className="animate-spin" />{t('verifyingPayment')}
  </main>;
}
