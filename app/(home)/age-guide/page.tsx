'use client';

import {useCallback, useMemo, useState} from 'react';
import {useQuery} from '@tanstack/react-query';
import {useTranslations} from 'next-intl';
import {Header} from '@(home)/_components/ecommerce/header';
import {Footer} from '@(home)/_components/ecommerce/footer';
import {CartDrawer} from '@(home)/_components/ecommerce/cart-drawer';
import {QuickViewModal} from '@(home)/_components/ecommerce/quick-view-modal';
import {BackToTop} from '@(home)/_components/ecommerce/back-to-top';
import {MobileBottomNav} from '@(home)/_components/ecommerce/mobile-bottom-nav';
import {CompareBar} from '@(home)/_components/ecommerce/compare-bar';
import {CompareDrawer} from '@(home)/_components/ecommerce/compare-drawer';
import {FlyToCart} from '@(home)/_components/ecommerce/fly-to-cart';
import HomePageService from '@(home)/_services/HomePageService';
import {useAttributeTypes} from '@root/app/types/useAttributeTypes';
import {
  parseAgeRangeKey,
  YOUNG_CHILD_MONTHS_THRESHOLD,
} from '@(home)/_lib/age-range';
import {AgeGuideForm} from './_components/age-guide-form';
import {AgeGuideResults} from './_components/age-guide-results';
import {SafetyDisclaimer} from './_components/safety-disclaimer';

const homePageService = new HomePageService();

function childMonthsFromAgeKeys(ageKeys: string[]): number {
  let minMonths = Number.POSITIVE_INFINITY;
  for (const key of ageKeys) {
    const parsed = parseAgeRangeKey(key);
    if (!parsed) continue;
    minMonths = Math.min(minMonths, parsed.minMonths);
  }
  return Number.isFinite(minMonths) ? minMonths : YOUNG_CHILD_MONTHS_THRESHOLD;
}

export default function AgeGuidePage() {
  const {byKey, keyFor} = useAttributeTypes();
  const ageType = byKey.get('agerange');
  const t = useTranslations('homepage.ageGuide');
  const [selectedAgeKeys, setSelectedAgeKeys] = useState<string[]>([]);
  const [selectedStyleKeys, setSelectedStyleKeys] = useState<string[]>([]);
  const [hideSafetyWarnings, setHideSafetyWarnings] = useState(false);
  const [searchToken, setSearchToken] = useState<{
    childMonths: number;
    ageKeys: string[];
    styleKeys: string[];
  } | null>(null);

  const {data: ageRangeAttributes = []} = useQuery({
    queryKey: ['all-products-ageRange-attributes', ageType?.id],
    enabled: !!ageType,
    queryFn: async () => {
      const result = await homePageService.getProductAttributesByType([
        ageType!.id,
      ]);
      return result.succeeded ? (result.data ?? []) : [];
    },
    staleTime: 60_000,
  });

  const {data: styleAttributes = []} = useQuery({
    queryKey: ['catalog-shopping-preferences'],
    queryFn: async () => {
      const result = await homePageService.getShoppingPreferences();
      return result.succeeded ? (result.data ?? []) : [];
    },
    staleTime: 60_000,
  });

  const attributeKeys = useMemo(() => {
    if (!searchToken) return [] as string[];
    return [...searchToken.ageKeys, ...searchToken.styleKeys];
  }, [searchToken]);

  const {data: fetchedProducts = [], isFetching} = useQuery({
    queryKey: ['age-guide-products', attributeKeys],
    queryFn: async () => {
      if (!searchToken || searchToken.ageKeys.length === 0) return [];
      const result = await homePageService.getProducts({
        pageIndex: 1,
        pageSize: 24,
        attributeKeys,
      });
      if (!result.succeeded) throw new Error(result.message ?? 'Failed');
      return result.data?.items ?? [];
    },
    enabled: !!searchToken && searchToken.ageKeys.length > 0,
    staleTime: 30_000,
  });

  const products = useMemo(() => {
    if (!hideSafetyWarnings) return fetchedProducts;
    return fetchedProducts.filter(
      (p) =>
        !(p.attributes ?? []).some(
          (a) => keyFor(a.attributeType) === 'fitandcare',
        ),
    );
  }, [fetchedProducts, hideSafetyWarnings, keyFor]);

  const matchingAgeLabels = useMemo(() => {
    if (!searchToken) return [];
    return ageRangeAttributes
      .filter((a) => searchToken.ageKeys.includes(a.key))
      .map((a) => a.displayName);
  }, [ageRangeAttributes, searchToken]);

  const shopHref = useMemo(() => {
    if (!searchToken || searchToken.ageKeys.length === 0) return '/products';
    const keys = [...searchToken.ageKeys, ...searchToken.styleKeys];
    return `/products?attributes=${encodeURIComponent(keys.join(','))}`;
  }, [searchToken]);

  const applySearch = useCallback((ageKeys: string[], styleKeys: string[]) => {
    if (ageKeys.length === 0) {
      setSearchToken(null);
      return;
    }
    setSearchToken({
      childMonths: childMonthsFromAgeKeys(ageKeys),
      ageKeys,
      styleKeys,
    });
  }, []);

  const toggleAge = useCallback(
    (key: string) => {
      setSelectedAgeKeys((prev) => {
        const next = prev.includes(key)
          ? prev.filter((k) => k !== key)
          : [...prev, key];
        applySearch(next, selectedStyleKeys);
        return next;
      });
    },
    [applySearch, selectedStyleKeys],
  );

  const toggleStyle = useCallback(
    (key: string) => {
      setSelectedStyleKeys((prev) => {
        const next = prev.includes(key)
          ? prev.filter((k) => k !== key)
          : [...prev, key];
        if (selectedAgeKeys.length > 0) {
          applySearch(selectedAgeKeys, next);
        }
        return next;
      });
    },
    [applySearch, selectedAgeKeys],
  );

  const handleHideSafetyChange = useCallback((value: boolean) => {
    setHideSafetyWarnings(value);
  }, []);

  return (
    <>
      <Header />
      <div className="min-h-screen flex flex-col pb-20 lg:pb-0">
        <main className="flex-1">
          <section className="relative overflow-hidden border-b border-ecommerce-border bg-gradient-to-br from-orange-50 via-ecommerce-surface to-amber-50/40 dark:from-orange-950/30 dark:via-ecommerce-surface dark:to-amber-950/20">
            <div className="mx-auto max-w-7xl px-4 py-10 sm:py-14">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-600 dark:text-orange-400">
                {t('eyebrow')}
              </p>
              <h1 className="mt-2 max-w-2xl text-3xl font-bold tracking-tight text-ecommerce-text-primary sm:text-4xl">
                {t('title')}
              </h1>
              <p className="mt-3 max-w-xl text-base text-ecommerce-text-muted sm:text-lg">
                {t('subtitle')}
              </p>
            </div>
          </section>

          <section className="mx-auto max-w-7xl px-4 py-8 sm:py-10">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,22rem)_1fr] lg:gap-10">
              <div className="space-y-4">
                <div className="rounded-2xl border border-ecommerce-border bg-ecommerce-surface p-5 shadow-sm sm:p-6">
                  <AgeGuideForm
                    selectedAgeKeys={selectedAgeKeys}
                    selectedStyleKeys={selectedStyleKeys}
                    ageRangeAttributes={ageRangeAttributes}
                    styleAttributes={styleAttributes}
                    hideSafetyWarnings={hideSafetyWarnings}
                    onToggleAge={toggleAge}
                    onToggleStyle={toggleStyle}
                    onHideSafetyChange={handleHideSafetyChange}
                  />
                </div>
                <SafetyDisclaimer />
              </div>

              <AgeGuideResults
                products={products}
                childMonths={
                  searchToken?.childMonths ??
                  childMonthsFromAgeKeys(selectedAgeKeys)
                }
                shopHref={shopHref}
                matchingAgeLabels={matchingAgeLabels}
                isLoading={!!searchToken && isFetching}
                hasSearched={!!searchToken}
              />
            </div>
          </section>
        </main>
        <Footer />
      </div>
      <CartDrawer />
      <QuickViewModal />
      <CompareDrawer />
      <CompareBar />
      <FlyToCart />
      <BackToTop />
      <MobileBottomNav />
    </>
  );
}
