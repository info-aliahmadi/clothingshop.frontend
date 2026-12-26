'use client';

import { useState, useMemo } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { Sparkles, Gift, Lightbulb, ShieldAlert, Award, RefreshCw, Baby, Sprout, UserPlus, LogIn, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslations, useLocale } from 'next-intl';
import { Header } from '@(home)/_components/ecommerce/header';
import { Footer } from '@(home)/_components/ecommerce/footer';
import { CartDrawer } from '@(home)/_components/ecommerce/cart-drawer';
import { QuickViewModal } from '@(home)/_components/ecommerce/quick-view-modal';
import { BackToTop } from '@(home)/_components/ecommerce/back-to-top';
import { MobileBottomNav } from '@(home)/_components/ecommerce/mobile-bottom-nav';
import { FlyToCart } from '@(home)/_components/ecommerce/fly-to-cart';
import { ProductCard } from '@(home)/_components/ecommerce/product-card';
import ProductListCard from '@(home)/_components/ecommerce/product-list';
import { Button } from '@(home)/_components/ui/button';
import { Input } from '@(home)/_components/ui/input';
import { Badge } from '@(home)/_components/ui/badge';
import AiService from '@(home)/_services/AiService';
import HomePageService from '@(home)/_services/HomePageService';
import { GiftFinderRequest, GiftFinderResponse } from '@(home)/_types/Ai/GiftFinderTypes';
import { useAuthStore } from '@(home)/_lib/store';
import { cn } from '@(home)/_lib/utils';
import { getHomeProductGridClassName } from '@(home)/_lib/product-grid-columns';
import CONFIG from '@root/config';
import AttributeType, { attributeTypeLabelKeys } from '@root/app/types/enums/AttributeType';
import { representativeAgeFromKey, ageToMonths } from '@(home)/_lib/age-range';
import ResultStatusEnum from '@root/app/types/enums/ResultStatusEnum';

const aiService = new AiService();
const FALLBACK_AGE_KEYS = ['0-12m', '1-2y', '2-3y', '3-5y', '5-8y', '8-12y', '12y+'] as const;

export default function GiftFinderPage() {
  const t = useTranslations('homepage.giftFinder');
  const tAll = useTranslations();
  const locale = useLocale();
  const homePageService = useMemo(() => new HomePageService(), []);
  const { data: session } = useSession();
  const isVisitor = !session?.user;
  const setLoginOpen = useAuthStore((s) => s.setLoginOpen);
  const setRegisterOpen = useAuthStore((s) => s.setRegisterOpen);

  const [query, setQuery] = useState('');
  const [selectedAgeKey, setSelectedAgeKey] = useState<string | null>(null);
  const [selectedGrowthAreaKeys, setSelectedGrowthAreaKeys] = useState<string[]>([]);
  const [resultData, setResultData] = useState<GiftFinderResponse | null>(null);

  const { data: ageRangeAttributes = [] } = useQuery({
    queryKey: ['all-products-ageRange-attributes'],
    queryFn: async () => {
      const result = await homePageService.getProductAttributesByType([AttributeType.AgeRange]);
      return result.succeeded ? (result.data ?? []) : [];
    },
    staleTime: 60_000,
  });

  const { data: growthAreaAttributes = [] } = useQuery({
    queryKey: ['all-products-style-attributes'],
    queryFn: async () => {
      const result = await homePageService.getProductAttributesByType([AttributeType.Style]);
      return result.succeeded ? (result.data ?? []) : [];
    },
    staleTime: 60_000,
  });

  const formatAgeLabel = (key?: string | null, fallbackLabel?: string | null): string => {
    if (key) {
      const cleanKey = key.trim();
      if (t.has(`ageRanges.${cleanKey}`)) {
        return t(`ageRanges.${cleanKey}`);
      }
      const attrMatch = ageRangeAttributes.find(
        (a) => a.key.toLowerCase() === cleanKey.toLowerCase(),
      );
      if (attrMatch) return attrMatch.displayName;
    }

    if (!fallbackLabel) return '';

    const matchYears = /(\d+)\s*(?:-|to|تا)\s*(\d+)\s*(?:years?|y|سال)?/i.exec(fallbackLabel);
    if (matchYears) {
      const candidateKey = `${matchYears[1]}-${matchYears[2]}y`;
      if (t.has(`ageRanges.${candidateKey}`)) {
        return t(`ageRanges.${candidateKey}`);
      }
      if (locale === 'fa') return `${matchYears[1]} تا ${matchYears[2]} سال`;
      if (locale === 'ar') return `${matchYears[1]} إلى ${matchYears[2]} سنوات`;
      return `${matchYears[1]} to ${matchYears[2]} years`;
    }

    const matchMonths = /(\d+)\s*(?:-|to|تا)\s*(\d+)\s*(?:months?|m|ماه)/i.exec(fallbackLabel);
    if (matchMonths) {
      const candidateKey = `${matchMonths[1]}-${matchMonths[2]}m`;
      if (t.has(`ageRanges.${candidateKey}`)) {
        return t(`ageRanges.${candidateKey}`);
      }
    }

    if (/12\s*\+/.test(fallbackLabel) && t.has('ageRanges.12y+')) {
      return t('ageRanges.12y+');
    }

    return fallbackLabel;
  };

  const ageOptions = useMemo(() => {
    if (ageRangeAttributes.length > 0) {
      return [...ageRangeAttributes]
        .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
        .map((attr) => ({
          key: attr.key,
          label: t.has(`ageRanges.${attr.key}`)
            ? t(`ageRanges.${attr.key}`)
            : attr.displayName,
        }));
    }

    return FALLBACK_AGE_KEYS.map((key) => ({
      key,
      label: t(`ageRanges.${key}`),
    }));
  }, [ageRangeAttributes, t]);

  const sortedGrowthAreaAttributes = useMemo(
    () =>
      [...growthAreaAttributes].sort(
        (a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0),
      ),
    [growthAreaAttributes],
  );

  const selectedChildMonths = useMemo(() => {
    if (!selectedAgeKey) return null;
    const rep = representativeAgeFromKey(selectedAgeKey);
    return rep ? ageToMonths(rep.years, rep.months) : null;
  }, [selectedAgeKey]);

  const examplePrompts = [
    t('examplePrompt1'),
    t('examplePrompt2'),
    t('examplePrompt3'),
    t('examplePrompt4'),
    t('examplePrompt5'),
  ];

  const mutation = useMutation({
    mutationFn: async (req: GiftFinderRequest) => {
      try {
        const res = await aiService.findGifts(req);
        const isOk = Boolean(res?.succeeded || res?.status === 200 || res?.data?.items);
        if (!isOk && !res?.data) {
          const err = new Error(res?.message || t('errorConnecting'));
          if (res?.status === ResultStatusEnum.RateLimited) {
            (err as any).isRateLimit = true;
          }
          throw err;
        }
        return res.data;
      } catch (err: any) {
        const errorObj =
          err instanceof Error ? err : new Error(err?.message || t('errorConnecting'));
        if (
          err?.status === 429 ||
          err?.isRateLimit ||
          errorObj.message?.includes('بیش از حد') ||
          errorObj.message?.includes('429')
        ) {
          (errorObj as any).isRateLimit = true;
        }
        throw errorObj;
      }
    },
    onSuccess: (data) => {
      setResultData(data || null);
    },
  });

  const handleSearch = (customPrompt?: string) => {
    const textToSearch = (customPrompt ?? query).trim();
    if (!textToSearch && !selectedAgeKey && selectedGrowthAreaKeys.length === 0) return;

    if (customPrompt) {
      setQuery(customPrompt);
    }

    mutation.mutate({
      query: textToSearch || t('defaultSearchPrompt'),
      ageRangeKey: selectedAgeKey,
      childAgeMonths: selectedChildMonths,
      preferredGrowthAreaKeys:
        selectedGrowthAreaKeys.length > 0 ? selectedGrowthAreaKeys : undefined,
      language: locale || 'auto',
      take: 8,
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSearch();
    }
  };

  const toggleGrowthArea = (key: string) => {
    setSelectedGrowthAreaKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  };

  const ageEnumLabel = tAll(attributeTypeLabelKeys[AttributeType.AgeRange]);
  const growthEnumLabel = tAll(attributeTypeLabelKeys[AttributeType.Style]);
  const safetyEnumLabel = tAll(attributeTypeLabelKeys[AttributeType.FitAndCare]);

  const resolvedResultAgeLabel = resultData?.criteria
    ? formatAgeLabel(resultData.criteria.ageRangeKey, resultData.criteria.ageRangeLabel)
    : '';

  return (
    <>
      <Header />
      <div className="min-h-screen bg-ecommerce-background flex flex-col pb-20 lg:pb-0">
        <main className="flex-1 py-8 sm:py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Header Title Section */}
            <div className="text-center max-w-2xl mx-auto mb-10">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-500/10 text-orange-600 dark:text-orange-400 text-sm font-medium mb-4">
                <Sparkles className="size-4 animate-pulse" />
                <span>{t('eyebrow')}</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-ecommerce-text-primary tracking-tight">
                {t('title')}
              </h1>
              <p className="mt-3 text-sm sm:text-base text-ecommerce-text-muted leading-relaxed">
                {t('subtitle')}
              </p>
            </div>

            {/* Search Box & Controls */}
            <div className="rounded-3xl border border-ecommerce-border bg-ecommerce-surface p-6 sm:p-8 shadow-sm mb-10 max-w-5xl mx-auto">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={t('inputPlaceholder')}
                    className="h-12 ps-11 pe-4 text-base rounded-2xl bg-ecommerce-surface-hover/50 border-ecommerce-border focus-visible:ring-orange-500"
                    disabled={mutation.isPending}
                  />
                  <Gift className="absolute start-3.5 top-1/2 -translate-y-1/2 size-5 text-ecommerce-text-muted" />
                </div>
                <Button
                  onClick={() => handleSearch()}
                  disabled={
                    mutation.isPending ||
                    (!query.trim() && !selectedAgeKey && selectedGrowthAreaKeys.length === 0)
                  }
                  className="h-12 px-6 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-medium shadow-md shadow-orange-500/20 shrink-0 gap-2"
                >
                  {mutation.isPending ? (
                    <>
                      <RefreshCw className="size-4 animate-spin" />
                      <span>{t('searchingButton')}</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="size-4" />
                      <span>{t('findButton')}</span>
                    </>
                  )}
                </Button>
              </div>

              {/* Age Range Quick Select (AttributeType.AgeRange) */}
              <div className="mt-6">
                <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ecommerce-text-muted mb-2.5">
                  <Baby className="size-3.5 text-orange-500" />
                  <span>{ageEnumLabel}</span>
                </span>
                <div className="flex flex-wrap gap-2">
                  {ageOptions.map((age) => {
                    const isSelected = selectedAgeKey === age.key;
                    return (
                      <button
                        key={age.key}
                        type="button"
                        onClick={() => setSelectedAgeKey(isSelected ? null : age.key)}
                        className={cn(
                          'rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-all',
                          isSelected
                            ? 'bg-orange-500 text-white shadow-sm ring-2 ring-orange-500/30'
                            : 'bg-ecommerce-surface-hover text-ecommerce-text-secondary hover:bg-orange-500/10 hover:text-orange-600',
                        )}
                      >
                        {age.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Style attributes (AttributeType.Style) */}
              {sortedGrowthAreaAttributes.length > 0 && (
                <div className="mt-5">
                  <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ecommerce-text-muted mb-2.5">
                    <Sprout className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>{growthEnumLabel}</span>
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {sortedGrowthAreaAttributes.map((attr) => {
                      const isSelected = selectedGrowthAreaKeys.includes(attr.key);
                      return (
                        <button
                          key={attr.id}
                          type="button"
                          onClick={() => toggleGrowthArea(attr.key)}
                          title={attr.description ?? undefined}
                          className={cn(
                            'rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-all',
                            isSelected
                              ? 'bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-600/30'
                              : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20',
                          )}
                        >
                          {attr.displayName}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Example Prompts */}
              <div className="mt-6 pt-5 border-t border-ecommerce-border/60">
                <span className="flex items-center gap-1.5 text-xs font-medium text-ecommerce-text-muted mb-2.5">
                  <Lightbulb className="size-3.5 text-amber-500" />
                  <span>{t('examplePromptsLabel')}</span>
                </span>
                <div className="flex flex-wrap gap-2">
                  {examplePrompts.map((promptText, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSearch(promptText)}
                      disabled={mutation.isPending}
                      className="text-start text-xs text-ecommerce-text-secondary bg-ecommerce-surface-hover/80 hover:bg-orange-500/10 hover:text-orange-600 border border-ecommerce-border/80 px-3 py-1.5 rounded-xl transition-colors"
                    >
                      {promptText}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Results Section */}
            <AnimatePresence mode="wait">
              {mutation.isPending && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="rounded-3xl border border-dashed border-orange-500/30 bg-orange-500/5 p-12 text-center my-8"
                >
                  <RefreshCw className="size-8 text-orange-500 animate-spin mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-ecommerce-text-primary mb-2">
                    {t('aiAnalyzingTitle')}
                  </h3>
                  <p className="text-sm text-ecommerce-text-muted max-w-md mx-auto">
                    {t('aiAnalyzingDesc')}
                  </p>
                </motion.div>
              )}

              {mutation.isError && (
                (() => {
                  const isRateLimit = Boolean((mutation.error as any)?.isRateLimit);

                  if (isRateLimit && isVisitor) {
                    return (
                      <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="rounded-3xl border border-orange-500/30 bg-gradient-to-br from-orange-500/10 via-amber-500/5 to-ecommerce-surface p-6 sm:p-8 text-center my-8 max-w-2xl mx-auto shadow-sm"
                      >
                        <div className="size-14 rounded-2xl bg-orange-500 text-white flex items-center justify-center mx-auto mb-4 shadow-md shadow-orange-500/30">
                          <UserPlus className="size-7" />
                        </div>
                        <h3 className="text-lg sm:text-xl font-bold text-ecommerce-text-primary mb-2">
                          {t('visitorLimitTitle')}
                        </h3>
                        <p className="text-sm text-ecommerce-text-muted leading-relaxed max-w-lg mx-auto mb-6">
                          {t('visitorLimitDesc')}
                        </p>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                          <Button
                            type="button"
                            onClick={() => setRegisterOpen(true)}
                            className="w-full sm:w-auto h-11 px-6 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-medium shadow-md shadow-orange-500/20 gap-2"
                          >
                            <Sparkles className="size-4" />
                            <span>{t('visitorLimitSignUp')}</span>
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setLoginOpen(true)}
                            className="w-full sm:w-auto h-11 px-6 rounded-2xl border-ecommerce-border hover:bg-ecommerce-surface-hover text-ecommerce-text-primary gap-2"
                          >
                            <LogIn className="size-4" />
                            <span>{t('visitorLimitLogin')}</span>
                          </Button>
                        </div>
                      </motion.div>
                    );
                  }

                  if (isRateLimit && !isVisitor) {
                    return (
                      <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="rounded-3xl border border-amber-500/30 bg-amber-500/10 p-6 sm:p-8 text-center my-8 max-w-2xl mx-auto shadow-sm"
                      >
                        <div className="size-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center mx-auto mb-3 shadow-md shadow-amber-500/30">
                          <Clock className="size-6" />
                        </div>
                        <h3 className="text-base sm:text-lg font-bold text-ecommerce-text-primary mb-2">
                          {t('userLimitTitle')}
                        </h3>
                        <p className="text-sm text-ecommerce-text-muted leading-relaxed max-w-md mx-auto">
                          {mutation.error?.message || t('userLimitDesc')}
                        </p>
                      </motion.div>
                    );
                  }

                  return (
                    <motion.div
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="rounded-3xl border border-red-500/20 bg-red-500/10 p-6 text-center my-6 max-w-2xl mx-auto"
                    >
                      <ShieldAlert className="size-8 text-red-500 mx-auto mb-2" />
                      <p className="text-sm font-medium text-red-700 dark:text-red-400">
                        {mutation.error?.message || t('errorConnecting')}
                      </p>
                    </motion.div>
                  );
                })()
              )}

              {resultData && !mutation.isPending && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  className="space-y-8"
                >
                  {/* AI Reasoning Summary Banner */}
                  <div className="rounded-3xl border border-orange-500/20 bg-gradient-to-r from-orange-500/10 via-amber-500/5 to-transparent p-6 sm:p-8">
                    <div className="flex items-start gap-4">
                      <div className="size-11 rounded-2xl bg-orange-500 text-white flex items-center justify-center shrink-0 shadow-md shadow-orange-500/30">
                        <Sparkles className="size-5" />
                      </div>
                      <div className="space-y-3 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-lg sm:text-xl font-bold text-ecommerce-text-primary">
                            {t('consultantTitle')}
                          </h2>
                          {resolvedResultAgeLabel && (
                            <Badge
                              variant="outline"
                              className="border-orange-500/30 bg-orange-500/10 text-orange-700 dark:text-orange-300 gap-1.5"
                            >
                              <Baby className="size-3.5" />
                              <span>
                                {ageEnumLabel}: {resolvedResultAgeLabel}
                              </span>
                            </Badge>
                          )}
                        </div>

                        <p className="text-sm sm:text-base text-ecommerce-text-primary/90 leading-relaxed">
                          {resultData.aiSummary}
                        </p>

                        {/* Matched styles (AttributeType.Style) */}
                        {((resultData.criteria?.growthAreaAttributes?.length || 0) > 0 ||
                          (resultData.criteria?.growthAreas?.length || 0) > 0) && (
                          <div className="flex flex-wrap items-center gap-1.5 pt-2">
                            <span className="inline-flex items-center gap-1 text-xs text-ecommerce-text-muted self-center me-1">
                              <Sprout className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                              <span>{growthEnumLabel}:</span>
                            </span>
                            {(resultData.criteria.growthAreaAttributes?.length
                              ? resultData.criteria.growthAreaAttributes
                              : resultData.criteria.growthAreas ?? []
                            ).map((item, idx) => {
                              const displayName =
                                typeof item === 'string' ? item : item.displayName;
                              const title =
                                typeof item === 'string' ? undefined : item.description ?? undefined;
                              const key =
                                typeof item === 'string' ? `growth-${idx}` : item.key || `growth-${item.id}`;
                              return (
                                <span
                                  key={key}
                                  title={title}
                                  className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-medium"
                                >
                                  <Award className="size-3" />
                                  <span>{displayName}</span>
                                </span>
                              );
                            })}
                          </div>
                        )}

                        {/* Safety Advisories (AttributeType.FitAndCare) */}
                        {(resultData.criteria?.safetyAdvisories?.length || 0) > 0 && (
                          <div className="flex items-center gap-2 text-xs text-amber-700 dark:text-amber-400 bg-amber-500/10 px-3 py-1.5 rounded-xl w-fit">
                            <ShieldAlert className="size-3.5 shrink-0" />
                            <span>
                              {safetyEnumLabel}: {resultData.criteria.safetyAdvisories?.join('، ') || '-'}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Product Grid */}
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-bold text-ecommerce-text-primary">
                        {t('recommendedProductsTitle', { count: resultData.items?.length || 0 })}
                      </h3>
                    </div>

                    {(resultData.items?.length || 0) > 0 ? (
                      <>
                        <div className="grid grid-cols-1 gap-4 sm:hidden">
                          {resultData.items.map((item, index) => (
                            <div key={'mobile-gift-' + item.product.id} className="flex flex-col space-y-2">
                              <ProductListCard product={item.product} index={index} />
                              {item.recommendationReason && (
                                <div className="text-xs bg-ecommerce-surface-hover/70 border border-ecommerce-border/60 rounded-xl p-3 text-ecommerce-text-secondary leading-relaxed">
                                  <span className="font-semibold text-orange-600 dark:text-orange-400 block mb-1">
                                    {t('reasonPrefix')}
                                  </span>
                                  {item.recommendationReason}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>

                        <div
                          className={`hidden ${getHomeProductGridClassName(CONFIG.HOME_PRODUCT_GRID_COLUMNS, 'sm:grid')}`}
                        >
                          {resultData.items.map((item, index) => (
                            <div key={'gift-' + item.product.id} className="flex flex-col h-full space-y-3">
                              <div className="flex-1 h-full">
                                <ProductCard product={item.product} index={index} />
                              </div>

                              {/* AI Recommendation Reason Snippet */}
                              {item.recommendationReason && (
                                <div className="text-xs bg-ecommerce-surface-hover/70 border border-ecommerce-border/60 rounded-xl p-3 text-ecommerce-text-secondary leading-relaxed">
                                  <span className="font-semibold text-orange-600 dark:text-orange-400 block mb-1">
                                    {t('reasonPrefix')}
                                  </span>
                                  {item.recommendationReason}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </>
                    ) : (
                      <div className="rounded-2xl border border-ecommerce-border bg-ecommerce-surface p-12 text-center">
                        <p className="text-ecommerce-text-muted text-sm">{t('noResults')}</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
        <Footer />
        <CartDrawer />
        <QuickViewModal />
        <BackToTop />
        <MobileBottomNav />
        <FlyToCart />
      </div>
    </>
  );
}
