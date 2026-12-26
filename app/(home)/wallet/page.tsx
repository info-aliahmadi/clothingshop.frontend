'use client';

import {Suspense, useCallback, useEffect, useMemo, useState} from 'react';
import Link from 'next/link';
import {useRouter, useSearchParams} from 'next/navigation';
import {useSession} from 'next-auth/react';
import {useTranslations} from 'next-intl';
import {toast} from 'sonner';
import {
  CheckCircle2,
  Loader2,
  Wallet,
  XCircle,
} from 'lucide-react';

import {Header} from '@(home)/_components/ecommerce/header';
import {Footer} from '@(home)/_components/ecommerce/footer';
import {CartDrawer} from '@(home)/_components/ecommerce/cart-drawer';
import {QuickViewModal} from '@(home)/_components/ecommerce/quick-view-modal';
import {BackToTop} from '@(home)/_components/ecommerce/back-to-top';
import {MobileBottomNav} from '@(home)/_components/ecommerce/mobile-bottom-nav';
import {CompareBar} from '@(home)/_components/ecommerce/compare-bar';
import {CompareDrawer} from '@(home)/_components/ecommerce/compare-drawer';
import {FlyToCart} from '@(home)/_components/ecommerce/fly-to-cart';
import {Button} from '@(home)/_components/ui/button';
import {Label} from '@(home)/_components/ui/label';
import {Card, CardContent, CardHeader, CardTitle} from '@(home)/_components/ui/card';
import CurrencyInput from '@(home)/_components/shared/CurrencyInput';
import MyOrderService from '@(home)/_services/MyOrderService';
import CurrencyViewer from '@root/utils/CurrencyViewer';
import CONFIG from '@root/config';

export default function WalletPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-ecommerce-red animate-spin" />
        </div>
      }>
      <WalletPageInner />
    </Suspense>
  );
}

function WalletPageInner() {
  const t = useTranslations('homepage.walletPage');
  const router = useRouter();
  const searchParams = useSearchParams();
  const {data: session, status} = useSession();

  const [amount, setAmount] = useState<number>(CONFIG.CREDIT_TOPUP_PRESETS[1]);
  /** null = using a preset chip; number = custom typed amount */
  const [customAmount, setCustomAmount] = useState<number | null>(null);
  const [purchasing, setPurchasing] = useState(false);
  const [paymentFailed, setPaymentFailed] = useState(false);
  const [failMessage, setFailMessage] = useState<string | null>(null);
  const [topUpSuccess, setTopUpSuccess] = useState<{
    amount: number;
    balance: number;
    tracking?: string | null;
    topUpId?: number;
  } | null>(null);

  const faceValue = useMemo(() => {
    if (customAmount != null) return Math.round(customAmount);
    return amount;
  }, [amount, customAmount]);

  const amountValid =
    faceValue >= CONFIG.CREDIT_TOPUP_MIN_AMOUNT &&
    faceValue <= CONFIG.CREDIT_TOPUP_MAX_AMOUNT;

  useEffect(() => {
    const result = searchParams.get('result');
    if (!result) return;

    if (result === 'failed') {
      setPaymentFailed(true);
      setFailMessage(searchParams.get('message'));
      setTopUpSuccess(null);
      return;
    }

    if (result === 'success') {
      setPaymentFailed(false);
      setTopUpSuccess({
        amount: Number(searchParams.get('amount') || 0),
        balance: Number(searchParams.get('balance') || 0),
        tracking: searchParams.get('tracking'),
        topUpId: Number(searchParams.get('topUpId') || 0) || undefined,
      });
    }
  }, [searchParams]);

  const requireLogin = useCallback(
    (callbackUrl: string) => {
      router.push(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
    },
    [router],
  );

  const handleTopUp = async () => {
    if (status !== 'authenticated' || !session?.user?.accessToken) {
      requireLogin('/wallet');
      return;
    }
    if (!amountValid) {
      toast.error(
        t('amountOutOfRange', {
          min: CurrencyViewer(
            CONFIG.CREDIT_TOPUP_MIN_AMOUNT,
            CONFIG.DEFAULT_CURRENCY,
          ),
          max: CurrencyViewer(
            CONFIG.CREDIT_TOPUP_MAX_AMOUNT,
            CONFIG.DEFAULT_CURRENCY,
          ),
        }),
      );
      return;
    }

    setPurchasing(true);
    setPaymentFailed(false);
    setTopUpSuccess(null);
    try {
      const service = new MyOrderService(session.user.accessToken);
      const result = await service.createCreditTopUp(faceValue);
      if (result.succeeded && result.data?.redirectUrl) {
        try {
          sessionStorage.setItem(CONFIG.PENDING_PAYMENT_KIND_KEY, 'creditTopUp');
        } catch {
          /* ignore */
        }
        window.location.href = result.data.redirectUrl;
        return;
      }
      toast.error(result.message || t('purchaseFailed'));
    } catch {
      toast.error(t('purchaseFailed'));
    } finally {
      setPurchasing(false);
    }
  };

  return (
    <>
      <div className="min-h-screen flex flex-col bg-white dark:bg-ecommerce-surface">
        <Header />
        <main className="flex-1">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="mb-8">
              <div className="inline-flex items-center gap-2 text-ecommerce-red mb-3">
                <Wallet className="w-5 h-5" />
                <span className="text-sm font-semibold tracking-wide uppercase">
                  {t('badge')}
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-ecommerce-text-primary">
                {t('title')}
              </h1>
              <p className="mt-2 text-ecommerce-text-muted max-w-2xl">
                {t('subtitle')}
              </p>
            </div>

            {paymentFailed && (
              <Card className="mb-8 border-red-200 bg-red-50 dark:bg-red-950/30 dark:border-red-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-red-700 dark:text-red-300">
                    <XCircle className="w-5 h-5" />
                    {t('paymentFailed')}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {failMessage && (
                    <p className="text-sm text-red-600 dark:text-red-400">
                      {failMessage}
                    </p>
                  )}
                  <p className="text-sm text-ecommerce-text-muted">
                    {t('paymentFailedHint')}
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setPaymentFailed(false);
                      router.replace('/wallet');
                    }}>
                    {t('tryAgain')}
                  </Button>
                </CardContent>
              </Card>
            )}

            {topUpSuccess && (
              <Card className="mb-8 border-ecommerce-emerald/30 bg-ecommerce-emerald/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-ecommerce-emerald">
                    <CheckCircle2 className="w-5 h-5" />
                    {t('purchaseSuccess')}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {topUpSuccess.amount > 0 && (
                    <p className="text-sm text-ecommerce-text-primary">
                      {t('creditedAmount')}:{' '}
                      <strong>
                        {CurrencyViewer(
                          topUpSuccess.amount,
                          CONFIG.DEFAULT_CURRENCY,
                        )}
                      </strong>
                    </p>
                  )}
                  <p className="text-sm text-ecommerce-text-primary">
                    {t('newBalance')}:{' '}
                    <strong>
                      {CurrencyViewer(
                        topUpSuccess.balance,
                        CONFIG.DEFAULT_CURRENCY,
                      )}
                    </strong>
                  </p>
                  {topUpSuccess.tracking && (
                    <p className="text-xs text-ecommerce-text-muted font-mono">
                      {t('tracking')}: {topUpSuccess.tracking}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Button asChild className="bg-ecommerce-red hover:bg-ecommerce-red/90 text-white">
                      <Link href="/profile?tab=wallet">{t('viewWallet')}</Link>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setTopUpSuccess(null);
                        router.replace('/wallet');
                      }}>
                      {t('topUpAgain')}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card className="border-ecommerce-border">
              <CardHeader>
                <CardTitle className="text-lg">{t('topUpTitle')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div>
                  <Label className="text-sm mb-2 block">{t('chooseAmount')}</Label>
                  <div className="flex flex-wrap gap-2">
                    {CONFIG.CREDIT_TOPUP_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => {
                          setAmount(preset);
                          setCustomAmount(null);
                        }}
                        className={`px-3 py-2 rounded-lg text-sm font-medium border transition-colors ${
                          customAmount == null && amount === preset
                            ? 'bg-ecommerce-red text-white border-ecommerce-red'
                            : 'bg-ecommerce-surface-hover border-ecommerce-border text-ecommerce-text-primary hover:border-ecommerce-red/40'
                        }`}>
                        {CurrencyViewer(preset, CONFIG.DEFAULT_CURRENCY)}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label htmlFor="walletCustomAmount" className="text-sm mb-1.5 block">
                    {t('customAmount')}
                  </Label>
                  <CurrencyInput
                    id="walletCustomAmount"
                    value={customAmount}
                    onChange={setCustomAmount}
                    placeholder={t('customAmountPlaceholder')}
                    className="h-11"
                  />
                  <p className="text-xs text-ecommerce-text-muted mt-1.5">
                    {t('amountRange', {
                      min: CurrencyViewer(
                        CONFIG.CREDIT_TOPUP_MIN_AMOUNT,
                        CONFIG.DEFAULT_CURRENCY,
                      ),
                      max: CurrencyViewer(
                        CONFIG.CREDIT_TOPUP_MAX_AMOUNT,
                        CONFIG.DEFAULT_CURRENCY,
                      ),
                    })}
                  </p>
                </div>

                <div className="flex items-center justify-between rounded-lg bg-ecommerce-surface-hover px-4 py-3">
                  <span className="text-sm text-ecommerce-text-muted">
                    {t('youPay')}
                  </span>
                  <span className="text-xl font-extrabold text-ecommerce-red">
                    {CurrencyViewer(
                      amountValid ? faceValue : 0,
                      CONFIG.DEFAULT_CURRENCY,
                    )}
                  </span>
                </div>

                {status !== 'authenticated' && (
                  <p className="text-sm text-ecommerce-amber">{t('loginRequired')}</p>
                )}

                <Button
                  type="button"
                  onClick={handleTopUp}
                  disabled={purchasing || !amountValid}
                  className="w-full h-11 bg-ecommerce-red hover:bg-ecommerce-red/90 text-white">
                  {purchasing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    t('payNow')
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>
        </main>
        <Footer />
      </div>
      <CartDrawer />
      <QuickViewModal />
      <BackToTop />
      <MobileBottomNav />
      <FlyToCart />
      <CompareBar />
      <CompareDrawer />
    </>
  );
}
