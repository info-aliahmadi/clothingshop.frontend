'use client';

import {useCallback, useEffect, useState} from 'react';
import Link from 'next/link';
import {useSession} from 'next-auth/react';
import {useTranslations} from 'next-intl';
import {toast} from 'sonner';
import {
  ChevronDown,
  ChevronRight,
  Circle,
  Copy,
  Gift,
  Hexagon,
  Loader2,
  Plus,
  Sparkles,
  Square,
  Triangle,
} from 'lucide-react';

import {Card, CardContent, CardHeader, CardTitle} from '../../_components/ui/card';
import {Button} from '../../_components/ui/button';
import {Badge} from '../../_components/ui/badge';
import MyOrderService from '../../_services/MyOrderService';
import GiftCardModel, {GiftCardStatus} from '../../_types/Order/GiftCardModel';
import GiftCardPurchaseModel from '../../_types/Order/GiftCardPurchaseModel';
import CurrencyViewer from '@root/utils/CurrencyViewer';
import CONFIG from '@root/config';
import {DateTimeViewer, showDistanceToNow} from '@root/utils/DateViewer';
import PaymentStatus, {
  paymentStatusLabelKeys,
} from '@root/app/types/enums/PaymentStatus';

function statusLabelKey(status: GiftCardStatus): string {
  switch (status) {
    case GiftCardStatus.Active:
      return 'statusActive';
    case GiftCardStatus.FullyRedeemed:
      return 'statusRedeemed';
    case GiftCardStatus.Disabled:
      return 'statusDisabled';
    case GiftCardStatus.Expired:
      return 'statusExpired';
    default:
      return 'statusUnknown';
  }
}

function statusBadgeClass(status: GiftCardStatus): string {
  switch (status) {
    case GiftCardStatus.Active:
      return 'bg-ecommerce-emerald/10 text-ecommerce-emerald';
    case GiftCardStatus.FullyRedeemed:
      return 'bg-ecommerce-text-muted/10 text-ecommerce-text-muted';
    case GiftCardStatus.Disabled:
      return 'bg-red-500/10 text-red-500';
    case GiftCardStatus.Expired:
      return 'bg-ecommerce-amber/10 text-ecommerce-amber';
    default:
      return 'bg-ecommerce-surface-hover text-ecommerce-text-secondary';
  }
}

function paymentBadgeClass(status: PaymentStatus): string {
  switch (status) {
    case PaymentStatus.Paid:
      return 'bg-ecommerce-emerald/10 text-ecommerce-emerald';
    case PaymentStatus.Pending:
    case PaymentStatus.Authorized:
      return 'bg-ecommerce-amber/10 text-ecommerce-amber';
    case PaymentStatus.Failed:
      return 'bg-red-500/10 text-red-500';
    case PaymentStatus.Voided:
      return 'bg-ecommerce-text-muted/10 text-ecommerce-text-muted';
    default:
      return 'bg-ecommerce-surface-hover text-ecommerce-text-secondary';
  }
}

const PURCHASES_PAGE_SIZE = 10;

export function GiftCardsTab() {
  const t = useTranslations('homepage.profile.giftCards');
  const tRoot = useTranslations();
  const {data: session} = useSession();
  const jwt = session?.user?.accessToken;
  const locale = session?.user?.defaultLanguage ?? CONFIG.DEFAULT_LANGUAGE;

  const [cards, setCards] = useState<GiftCardModel[]>([]);
  const [purchases, setPurchases] = useState<GiftCardPurchaseModel[]>([]);
  const [purchasesPage, setPurchasesPage] = useState(1);
  const [purchasesTotal, setPurchasesTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [expandedPurchaseId, setExpandedPurchaseId] = useState<number | null>(
    null,
  );

  const hasMorePurchases = purchases.length < purchasesTotal;

  const load = useCallback(async () => {
    if (!jwt) return;
    setLoading(true);
    try {
      const service = new MyOrderService(jwt);
      const [cardsRes, purchasesRes] = await Promise.all([
        service.getMyGiftCards(50),
        service.getMyGiftCardPurchases(1, PURCHASES_PAGE_SIZE),
      ]);
      setCards(cardsRes.succeeded && cardsRes.data ? cardsRes.data : []);
      if (purchasesRes.succeeded && purchasesRes.data) {
        setPurchases(purchasesRes.data.items ?? []);
        setPurchasesTotal(purchasesRes.data.totalItems ?? 0);
        setPurchasesPage(1);
      } else {
        setPurchases([]);
        setPurchasesTotal(0);
        setPurchasesPage(1);
      }
    } catch {
      setCards([]);
      setPurchases([]);
      setPurchasesTotal(0);
    } finally {
      setLoading(false);
    }
  }, [jwt]);

  const loadMorePurchases = async () => {
    if (!jwt || loadingMore || !hasMorePurchases) return;
    setLoadingMore(true);
    try {
      const nextPage = purchasesPage + 1;
      const service = new MyOrderService(jwt);
      const purchasesRes = await service.getMyGiftCardPurchases(
        nextPage,
        PURCHASES_PAGE_SIZE,
      );
      if (purchasesRes.succeeded && purchasesRes.data) {
        setPurchases((prev) => [
          ...prev,
          ...(purchasesRes.data!.items ?? []),
        ]);
        setPurchasesTotal(purchasesRes.data.totalItems ?? 0);
        setPurchasesPage(nextPage);
      }
    } finally {
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    load();
  }, [load]);

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success(t('copied'));
    } catch {
      toast.error(t('copyFailed'));
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="w-8 h-8 animate-spin text-ecommerce-red" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-ecommerce-text-primary">
            {t('title')}
          </h2>
          <p className="text-sm text-ecommerce-text-muted mt-0.5">{t('desc')}</p>
        </div>
        <Button asChild className="bg-ecommerce-red hover:bg-ecommerce-red/90 text-white">
          <Link href="/gift-cards">
            <Plus className="w-4 h-4 me-1.5" />
            {t('buy')}
          </Link>
        </Button>
      </div>

      {cards.length === 0 ? (
        <Card className="border-ecommerce-border bg-ecommerce-surface">
          <CardContent className="flex flex-col items-center justify-center py-14 gap-3">
            <Gift className="w-10 h-10 text-ecommerce-text-muted" />
            <p className="text-sm text-ecommerce-text-muted text-center">
              {t('empty')}
            </p>
            <Button asChild variant="outline" className="mt-2">
              <Link href="/gift-cards">{t('buy')}</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
          {cards.map((card) => {
            const canCopy = card.status === GiftCardStatus.Active;
            const isActive = card.status === GiftCardStatus.Active;
            return (
              <div
                key={card.id}
                className={`glass relative overflow-hidden rounded-2xl p-5 ring-1 ring-white/20 animated-gradient-bg sm:p-6 ${
                  isActive ? '' : 'opacity-80 grayscale-[0.35]'
                }`}
                style={{
                  background: isActive
                    ? 'linear-gradient(-45deg, #6A5ACD, #7C3AED, #8B5CF6, #20B2AA, #6A5ACD)'
                    : 'linear-gradient(-45deg, #64748B, #475569, #64748B, #334155, #64748B)',
                  backgroundSize: '400% 400%',
                }}>
                <div className="pointer-events-none absolute inset-0 hidden sm:block">
                  <div className="absolute top-[18%] end-[28%] w-5 h-5 bg-white/15 rounded-full floating-shape" />
                  <div
                    className="absolute bottom-[22%] start-[24%] w-3 h-3 bg-ecommerce-teal/25 rounded-full floating-shape"
                    style={{animationDelay: '-1.5s'}}
                  />
                  <div
                    className="absolute top-[42%] start-[8%] w-4 h-4 bg-ecommerce-amber/20 rounded-full floating-shape"
                    style={{animationDelay: '-3s'}}
                  />
                  <div className="absolute top-3 end-[12%] text-white/10 floating-shape">
                    <Hexagon size={22} />
                  </div>
                  <div
                    className="absolute bottom-4 start-[14%] text-white/10 floating-shape"
                    style={{animationDelay: '-2s'}}>
                    <Triangle size={16} />
                  </div>
                  <div
                    className="absolute top-1/2 end-[6%] text-white/10 floating-shape"
                    style={{animationDelay: '-3.5s'}}>
                    <Circle size={14} />
                  </div>
                  <div
                    className="absolute bottom-8 end-[30%] text-white/10 floating-shape"
                    style={{animationDelay: '-1s'}}>
                    <Square size={12} />
                  </div>
                </div>

                <div className="absolute top-0 end-0 h-28 w-28 -translate-y-1/3 translate-x-1/3 rounded-full bg-white/5 blur-2xl" />
                <div className="absolute bottom-0 start-0 h-24 w-24 translate-y-1/3 -translate-x-1/3 rounded-full bg-white/5 blur-2xl" />

                <div className="relative flex flex-col gap-4 text-white">
                  <div className="flex items-start justify-between gap-3">
                    <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
                      <Gift size={13} className="shrink-0" />
                      <Sparkles size={13} className="shrink-0" />
                      <span className="truncate">{t('cardLabel')}</span>
                    </span>
                    <Badge className="border-0 bg-white/20 text-white backdrop-blur-sm shrink-0">
                      {t(statusLabelKey(card.status))}
                    </Badge>
                  </div>

                  <div>
                    <p className="text-xs text-white/60 mb-1">{t('faceValue')}</p>
                    <p className="text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-white">
                      {CurrencyViewer(card.initialValue, CONFIG.DEFAULT_CURRENCY)}
                    </p>
                
                    <p className="mt-1 text-[11px] text-white/45">
                      {showDistanceToNow(locale, new Date(card.createdOnUtc))}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-2 pt-1">
                    <code
                      className="min-w-0 flex-1 h-11 rounded-xl border border-white/20 bg-white/15 px-3.5 flex items-center font-mono text-sm font-semibold tracking-wider text-white backdrop-blur-sm truncate"
                      dir="ltr">
                      {card.code}
                    </code>
                    {canCopy && (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => copyCode(card.code)}
                        className="h-11 shrink-0 rounded-xl bg-white px-4 font-semibold text-ecommerce-purple hover:bg-white/90 hover:shadow-[0_0_20px_rgba(255,255,255,0.25)] active:scale-95">
                        <Copy className="w-3.5 h-3.5 me-1.5" />
                        {t('copy')}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Card className="border-ecommerce-border bg-ecommerce-surface">
        <CardHeader>
          <CardTitle className="text-base">{t('paymentsTitle')}</CardTitle>
        </CardHeader>
        <CardContent>
          {purchases.length === 0 ? (
            <p className="text-sm text-ecommerce-text-muted py-6 text-center">
              {t('noPayments')}
            </p>
          ) : (
            <ul className="divide-y divide-ecommerce-border">
              {purchases.map((purchase) => {
                const isExpanded = expandedPurchaseId === purchase.id;
                const isPaid = purchase.paymentStatusId === PaymentStatus.Paid;
                return (
                  <li key={purchase.id} className="py-3">
                    <div className="flex items-start justify-between gap-3 text-sm">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-medium text-ecommerce-text-primary">
                            {t('purchasePayment')}
                          </p>
                          <Badge
                            className={`${paymentBadgeClass(purchase.paymentStatusId)} border-0`}>
                            {tRoot(
                              paymentStatusLabelKeys[purchase.paymentStatusId] ??
                                'fields.order.paymentStatusTypes.Pending',
                            )}
                          </Badge>
                        </div>
                        <p className="text-xs text-ecommerce-text-muted mt-0.5">
                          {showDistanceToNow(
                            locale,
                            new Date(purchase.createdOnUtc),
                          )}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <p
                          className={`font-semibold ${
                            isPaid
                              ? 'text-ecommerce-text-primary'
                              : 'text-ecommerce-text-muted'
                          }`}>
                          {CurrencyViewer(
                            purchase.amount,
                            CONFIG.DEFAULT_CURRENCY,
                          )}
                        </p>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="border-ecommerce-border"
                          onClick={() =>
                            setExpandedPurchaseId(
                              isExpanded ? null : purchase.id,
                            )
                          }>
                          {t('viewDetails')}
                          {isExpanded ? (
                            <ChevronDown className="w-3.5 h-3.5 ms-1" />
                          ) : (
                            <ChevronRight className="w-3.5 h-3.5 ms-1 rtl:rotate-180" />
                          )}
                        </Button>
                      </div>
                    </div>
                    {isExpanded && (
                      <div className="mt-3 pt-3 border-t border-ecommerce-border space-y-1.5 text-xs text-ecommerce-text-secondary">
                        <p>
                          <span className="font-semibold text-ecommerce-text-muted">
                            {tRoot('homepage.profile.paymentStatusLabel')}:
                          </span>{' '}
                          {tRoot(
                            paymentStatusLabelKeys[purchase.paymentStatusId] ??
                              'fields.order.paymentStatusTypes.Pending',
                          )}
                        </p>
                        {purchase.paymentDateUtc && (
                          <p>
                            <span className="font-semibold text-ecommerce-text-muted">
                              {tRoot('homepage.profile.paymentDate')}:
                            </span>{' '}
                            {DateTimeViewer(
                              locale,
                              new Date(purchase.paymentDateUtc),
                            )}
                          </p>
                        )}
                        {/* purchase.transactionTrackingCode && (
                          <p className="font-mono break-all">
                            <span className="font-semibold text-ecommerce-text-muted font-sans">
                              {t('authority')}:
                            </span>{' '}
                            {purchase.transactionTrackingCode}
                          </p>
                        )*/}
                        {purchase.paymentTrackingCode && (
                          <p className="font-mono break-all">
                            <span className="font-semibold text-ecommerce-text-muted font-sans">
                              {tRoot('homepage.profile.paymentTrackingCode')}:
                            </span>{' '}
                            {purchase.paymentTrackingCode}
                          </p>
                        )}
                        {purchase.issuedGiftCardCode && (
                          <p className="font-mono">
                            <span className="font-semibold text-ecommerce-text-muted font-sans">
                              {t('issuedCode')}:
                            </span>{' '}
                            {purchase.issuedGiftCardCode}
                          </p>
                        )}
                        {purchase.recipientEmail && (
                          <p>
                            <span className="font-semibold text-ecommerce-text-muted">
                              {t('recipient')}:
                            </span>{' '}
                            {purchase.recipientEmail}
                          </p>
                        )}
                        <p>
                          <span className="font-semibold text-ecommerce-text-muted">
                            {t('purchaseId')}:
                          </span>{' '}
                          #{purchase.id}
                        </p>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          {hasMorePurchases && (
            <div className="pt-4 flex justify-center">
              <Button
                type="button"
                variant="outline"
                className="border-ecommerce-border"
                disabled={loadingMore}
                onClick={() => void loadMorePurchases()}>
                {loadingMore ? (
                  <Loader2 className="w-4 h-4 animate-spin me-1.5" />
                ) : null}
                {tRoot('homepage.common.loadMore')}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
