'use client';

import {Suspense, useCallback, useEffect, useMemo, useState} from 'react';
import Link from 'next/link';
import {useRouter, useSearchParams} from 'next/navigation';
import {useSession} from 'next-auth/react';
import {useTranslations} from 'next-intl';
import {toast} from 'sonner';
import {
  Gift,
  Loader2,
  Copy,
  CheckCircle2,
  Wallet,
  Shield,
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
import {Input} from '@(home)/_components/ui/input';
import {Label} from '@(home)/_components/ui/label';
import {Card, CardContent, CardHeader, CardTitle} from '@(home)/_components/ui/card';
import CurrencyInput from '@(home)/_components/shared/CurrencyInput';
import MyOrderService from '@(home)/_services/MyOrderService';
import GiftCardModel from '@(home)/_types/Order/GiftCardModel';
import CurrencyViewer from '@root/utils/CurrencyViewer';
import CONFIG from '@root/config';
import {resolveApiMessage} from '@(home)/_lib/api-message';

export default function GiftCardsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-ecommerce-red animate-spin" />
        </div>
      }>
      <GiftCardsPageInner />
    </Suspense>
  );
}

function GiftCardsPageInner() {
  const t = useTranslations('homepage.giftCards');
  const tApi = useTranslations('apiErrors');
  const router = useRouter();
  const searchParams = useSearchParams();
  const {data: session, status} = useSession();

  const [amount, setAmount] = useState<number>(CONFIG.GIFT_CARD_PRESETS[1]);
  /** null = using a preset chip; number = custom typed amount */
  const [customAmount, setCustomAmount] = useState<number | null>(null);
  const [recipientEmail, setRecipientEmail] = useState('');
  const [recipientMessage, setRecipientMessage] = useState('');
  const [purchasing, setPurchasing] = useState(false);

  const [redeemCode, setRedeemCode] = useState('');
  const [redeeming, setRedeeming] = useState(false);

  const [issuedCard, setIssuedCard] = useState<GiftCardModel | null>(null);
  const [paymentFailed, setPaymentFailed] = useState(false);

  const faceValue = useMemo(() => {
    if (customAmount != null) return Math.round(customAmount);
    return amount;
  }, [amount, customAmount]);

  const amountValid =
    faceValue >= CONFIG.GIFT_CARD_MIN_AMOUNT &&
    faceValue <= CONFIG.GIFT_CARD_MAX_AMOUNT;

  // Handle return from payment callback (?result=success&giftCardId=…)
  useEffect(() => {
    const result = searchParams.get('result');
    if (!result) return;

    if (result === 'failed') {
      setPaymentFailed(true);
      return;
    }

    if (result === 'success' && session?.user?.accessToken) {
      const giftCardId = Number(searchParams.get('giftCardId') || 0);
      const code = searchParams.get('code');
      if (code) {
        setIssuedCard({
          id: giftCardId || 0,
          code,
          initialValue: Number(searchParams.get('amount') || 0),
          remainingValue: Number(searchParams.get('amount') || 0),
          currencyType: CONFIG.DEFAULT_CURRENCY,
          status: 0,
          createdOnUtc: new Date().toISOString(),
        });
        return;
      }
      if (giftCardId > 0) {
        const service = new MyOrderService(session.user.accessToken);
        service.getMyGiftCardById(giftCardId).then((res) => {
          if (res.succeeded && res.data) setIssuedCard(res.data);
        });
      }
    }
  }, [searchParams, session?.user?.accessToken]);

  const requireLogin = useCallback(
    (callbackUrl: string) => {
      router.push(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
    },
    [router],
  );

  const handlePurchase = async () => {
    if (status !== 'authenticated' || !session?.user?.accessToken) {
      requireLogin('/gift-cards');
      return;
    }
    if (!amountValid) {
      toast.error(t('amountOutOfRange', {
        min: CurrencyViewer(CONFIG.GIFT_CARD_MIN_AMOUNT, CONFIG.DEFAULT_CURRENCY),
        max: CurrencyViewer(CONFIG.GIFT_CARD_MAX_AMOUNT, CONFIG.DEFAULT_CURRENCY),
      }));
      return;
    }

    setPurchasing(true);
    setPaymentFailed(false);
    try {
      const service = new MyOrderService(session.user.accessToken);
      const result = await service.purchaseGiftCard({
        amount: faceValue,
        recipientEmail: recipientEmail.trim() || null,
        recipientMessage: recipientMessage.trim() || null,
      });

      if (result.succeeded && result.data?.redirectUrl) {
        try {
          sessionStorage.setItem(CONFIG.PENDING_PAYMENT_KIND_KEY, 'giftCard');
        } catch {
          /* ignore */
        }
        window.location.href = result.data.redirectUrl;
        return;
      }

      toast.error(
        resolveApiMessage(result.message, tApi, t('purchaseFailed')),
      );
    } catch {
      toast.error(t('purchaseFailed'));
    } finally {
      setPurchasing(false);
    }
  };

  const handleRedeem = async () => {
    if (status !== 'authenticated' || !session?.user?.accessToken) {
      requireLogin('/gift-cards');
      return;
    }
    const code = redeemCode.trim();
    if (!code) {
      toast.error(t('enterCode'));
      return;
    }

    setRedeeming(true);
    try {
      const service = new MyOrderService(session.user.accessToken);
      const result = await service.redeemGiftCard(code);
      if (result.succeeded && result.data) {
        toast.success(t('redeemSuccess', {
          balance: CurrencyViewer(
            result.data.availableBalance,
            CONFIG.DEFAULT_CURRENCY,
          ),
        }));
        setRedeemCode('');
      } else {
        toast.error(
          resolveApiMessage(result.message, tApi, t('redeemFailed')),
        );
      }
    } catch {
      toast.error(t('redeemFailed'));
    } finally {
      setRedeeming(false);
    }
  };

  const copyCode = async () => {
    if (!issuedCard?.code) return;
    try {
      await navigator.clipboard.writeText(issuedCard.code);
      toast.success(t('codeCopied'));
    } catch {
      toast.error(t('copyFailed'));
    }
  };

  return (
    <>
      <div className="min-h-screen flex flex-col bg-white dark:bg-ecommerce-surface">
        <Header />
        <main className="flex-1">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="mb-8">
              <div className="inline-flex items-center gap-2 text-ecommerce-red mb-3">
                <Gift className="w-5 h-5" />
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
              <div className="mb-6 rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/30 dark:border-red-800 px-4 py-3 text-sm text-red-700 dark:text-red-300">
                {t('paymentFailed')}
              </div>
            )}

            {issuedCard && (
              <Card className="mb-8 border-ecommerce-emerald/30 bg-ecommerce-emerald/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-ecommerce-emerald">
                    <CheckCircle2 className="w-5 h-5" />
                    {t('purchaseSuccess')}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-ecommerce-text-muted">
                    {t('yourCode')}
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <code className="text-lg sm:text-xl font-bold tracking-wider text-ecommerce-text-primary bg-white dark:bg-ecommerce-surface border border-ecommerce-border rounded-lg px-4 py-2">
                      {issuedCard.code}
                    </code>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={copyCode}
                      className="gap-1.5">
                      <Copy className="w-4 h-4" />
                      {t('copyCode')}
                    </Button>
                  </div>
                  {issuedCard.initialValue > 0 && (
                    <p className="text-sm text-ecommerce-text-primary">
                      {t('faceValue')}:{' '}
                      <strong>
                        {CurrencyViewer(
                          issuedCard.initialValue,
                          CONFIG.DEFAULT_CURRENCY,
                        )}
                      </strong>
                    </p>
                  )}
                  <p className="text-xs text-ecommerce-text-muted">
                    {t('redeemHint')}{' '}
                    <Link
                      href="/profile?tab=wallet"
                      className="text-ecommerce-red hover:underline">
                      {t('walletLink')}
                    </Link>
                  </p>
                </CardContent>
              </Card>
            )}

            <div className="grid gap-6 lg:grid-cols-2">
              {/* Purchase */}
              <Card className="border-ecommerce-border">
                <CardHeader>
                  <CardTitle className="text-lg">{t('buyTitle')}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div>
                    <Label className="text-sm mb-2 block">{t('chooseAmount')}</Label>
                    <div className="flex flex-wrap gap-2">
                      {CONFIG.GIFT_CARD_PRESETS.map((preset) => (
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
                    <Label htmlFor="customAmount" className="text-sm mb-1.5 block">
                      {t('customAmount')}
                    </Label>
                    <CurrencyInput
                      id="customAmount"
                      value={customAmount}
                      onChange={setCustomAmount}
                      placeholder={t('customAmountPlaceholder')}
                      className="h-11"
                    />
                    <p className="text-xs text-ecommerce-text-muted mt-1.5">
                      {t('amountRange', {
                        min: CurrencyViewer(
                          CONFIG.GIFT_CARD_MIN_AMOUNT,
                          CONFIG.DEFAULT_CURRENCY,
                        ),
                        max: CurrencyViewer(
                          CONFIG.GIFT_CARD_MAX_AMOUNT,
                          CONFIG.DEFAULT_CURRENCY,
                        ),
                      })}
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="recipientEmail" className="text-sm mb-1.5 block">
                      {t('recipientEmail')}{' '}
                      <span className="text-ecommerce-text-muted font-normal">
                        ({t('optional')})
                      </span>
                    </Label>
                    <Input
                      id="recipientEmail"
                      type="email"
                      value={recipientEmail}
                      onChange={(e) => setRecipientEmail(e.target.value)}
                      className="h-11"
                    />
                  </div>

                  <div>
                    <Label htmlFor="recipientMessage" className="text-sm mb-1.5 block">
                      {t('recipientMessage')}{' '}
                      <span className="text-ecommerce-text-muted font-normal">
                        ({t('optional')})
                      </span>
                    </Label>
                    <Input
                      id="recipientMessage"
                      value={recipientMessage}
                      onChange={(e) => setRecipientMessage(e.target.value)}
                      maxLength={500}
                      className="h-11"
                    />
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
                    <p className="text-xs text-ecommerce-text-muted flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5" />
                      {t('loginRequired')}
                    </p>
                  )}

                  <Button
                    type="button"
                    onClick={handlePurchase}
                    disabled={purchasing || !amountValid}
                    className="w-full h-12 bg-ecommerce-red hover:bg-ecommerce-red/90 text-white font-semibold">
                    {purchasing ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      t('buyNow')
                    )}
                  </Button>
                </CardContent>
              </Card>

              {/* Redeem */}
              <Card className="border-ecommerce-border">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Wallet className="w-5 h-5 text-ecommerce-red" />
                    {t('redeemTitle')}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-5">
                  <p className="text-sm text-ecommerce-text-muted">
                    {t('redeemDesc')}
                  </p>
                  <p className="text-xs rounded-lg border border-ecommerce-border bg-ecommerce-surface-hover px-3 py-2 text-ecommerce-text-secondary">
                    {t('redeemCreditNote')}
                  </p>
                  <div>
                    <Label htmlFor="redeemCode" className="text-sm mb-1.5 block">
                      {t('giftCode')}
                    </Label>
                    <Input
                      id="redeemCode"
                      value={redeemCode}
                      onChange={(e) => setRedeemCode(e.target.value.toUpperCase())}
                      placeholder={t('giftCodePlaceholder')}
                      maxLength={32}
                      className="h-11 font-mono tracking-wider"
                    />
                  </div>
                  <Button
                    type="button"
                    onClick={handleRedeem}
                    disabled={redeeming || !redeemCode.trim()}
                    variant="outline"
                    className="w-full h-12 font-semibold border-ecommerce-red text-ecommerce-red hover:bg-ecommerce-red/5">
                    {redeeming ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      t('redeemNow')
                    )}
                  </Button>
                  <Link
                    href="/profile?tab=wallet"
                    className="block text-center text-sm text-ecommerce-red hover:underline">
                    {t('viewWallet')}
                  </Link>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
        <CartDrawer />
        <QuickViewModal />
        <BackToTop />
        <MobileBottomNav />
        <FlyToCart />
        <CompareBar />
        <CompareDrawer />
      </div>
      <Footer />
    </>
  );
}
