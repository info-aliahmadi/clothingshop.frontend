'use client';

import {useShopSettings} from '@root/app/ShopSettingsProvider';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { ProductCard } from './product-card';
import { useUIStore } from '../../_lib/store';
import { Button } from '../ui/button';
import { Skeleton } from '../ui/skeleton';
import { SlidersHorizontal, Grid3X3, LayoutList, X, Filter, ArrowDown, PackageSearch, ArrowRight, Loader2, ArrowLeft } from 'lucide-react';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { useState, useMemo, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import HomePageService from '../../_services/HomePageService';
import ProductFilterModel from '../../_types/Product/ProductFilterModel';
import SortingType, { SortOption } from '@root/app/types/enums/SortingType';
import Link from 'next/link';
import ProductListCard from './product-list';
import CurrencyViewer from '@root/utils/CurrencyViewer';
import CONFIG from '@root/config';
import { resolveLocale } from '@root/utils/resolver';
import { Locale } from '@root/locales/Language';
import useDebounce from '../../_hooks/use-debounce';
import { PriceRangeSlider } from '../shared/price-range-slider';
import {
  getHomeProductGridClassName,
  getProductListClassName,
} from '../../_lib/product-grid-columns';

const DEFAULT_MAX_PRICE = 200_000_000;
const STEP_PRICE = 50_000;
const SORT_MAP: Record<SortOption, SortingType> = {
  'newest': SortingType.SortNewest,
  'oldest': SortingType.SortOldest,
  'price-asc': SortingType.SortPriceAsc,
  'price-desc': SortingType.SortPriceDesc,
  'popular': SortingType.SortPopular,
  'rating': SortingType.SortRating,
  'name-asc': SortingType.SortNameAsc,
  'name-desc': SortingType.SortNameDesc,
};

export function ProductGrid() {
  const {currencyType: shopCurrency} = useShopSettings();
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const isRTL = resolveLocale(locale).direction === 'rtl';
  const { searchQuery, selectedCategory, sortBy, setSortBy, setSelectedCategory } = useUIStore();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);

  const sortOptions: { value: SortOption; label: string }[] = [
    { value: 'newest', label: t('homepage.shopPage.sortNewest') },
    { value: 'oldest', label: t('homepage.shopPage.sortOldest') },
    { value: 'price-asc', label: t('homepage.shopPage.sortPriceAsc') },
    { value: 'price-desc', label: t('homepage.shopPage.sortPriceDesc') },
    { value: 'popular', label: t('homepage.shopPage.sortPopular') },
    { value: 'rating', label: t('homepage.shopPage.sortRating') },
    { value: 'name-asc', label: t('homepage.shopPage.sortNameAsc') },
    { value: 'name-desc', label: t('homepage.shopPage.sortNameDesc') },
  ];

  const { data: categories = [] } = useQuery({
    queryKey: ['featured-categories'],
    queryFn: async () => {
      const service = new HomePageService();
      const result = await service.getAllFeaturedCategories();
      return result.succeeded ? result.data ?? [] : [];
    },
  });

  const selectedCategoryId = useMemo(() => {
    if (!selectedCategory) return null;
    const cat = categories.find((c) => c.key === selectedCategory);
    return cat?.id ?? null;
  }, [selectedCategory, categories]);

  const [sliderValue, setSliderValue] = useState<[number, number]>([0, DEFAULT_MAX_PRICE]);
  const debouncedSliderValue = useDebounce(sliderValue, 800);
  const [hasDiscounts, setHasDiscounts] = useState<boolean>(false);

  const filter = useMemo((): Omit<ProductFilterModel, 'pageIndex'> => ({
    pageSize: CONFIG.PRODUCTS_PER_PAGE,
    searchInput: searchQuery,
    categoryIds: selectedCategoryId ? [selectedCategoryId] : undefined,
    sorting: SORT_MAP[sortBy] ?? SortingType.SortNewest,
    fromSellUnitPrice: debouncedSliderValue[0] > 0 ? debouncedSliderValue[0] : undefined,
    toSellUnitPrice: debouncedSliderValue[1] < DEFAULT_MAX_PRICE ? debouncedSliderValue[1] : undefined,
    hasDiscounts: hasDiscounts || undefined,
  }), [searchQuery, selectedCategoryId, sortBy, debouncedSliderValue, hasDiscounts]);

  const debouncedFilter = useDebounce(filter, 400);

  const { data, isLoading, isError, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: ['productsFeatured', debouncedFilter],
    queryFn: async ({ pageParam }) => {
      const service = new HomePageService();
      const result = await service.getFeaturedProductsByFilter({ ...debouncedFilter, pageIndex: pageParam } as ProductFilterModel);
      if (!result.succeeded) throw new Error(result.message ?? 'Failed to load products');
      return result.data;
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      if (!lastPage) return undefined;
      const currentPage = lastPage.pageIndex ?? 1;
      const totalPages = lastPage.totalPages ?? 1;
      return currentPage < totalPages ? currentPage + 1 : undefined;
    },
  });

  const products = data?.pages.flatMap((page) => page?.items ?? []) ?? [];
  const total = data?.pages[0]?.totalItems ?? 0;
  const maxPriceRange = data?.pages[0]?.maxRange ?? 0;

  useEffect(() => {
    if (maxPriceRange > 0 && sliderValue[1] === DEFAULT_MAX_PRICE) {
      setSliderValue([0, maxPriceRange]);
    }
  }, [maxPriceRange, sliderValue]);

  const handleClearPrice = useCallback(() => {
    setSliderValue([0, maxPriceRange]);
  }, [maxPriceRange]);

  const handleCategoryClick = useCallback((slug: string | null) => {
    setSelectedCategory(slug);
  }, [setSelectedCategory]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (selectedCategory) count++;
    if (sliderValue[0] > 0 || sliderValue[1] < DEFAULT_MAX_PRICE) count++;
    if (hasDiscounts) count++;
    if (searchQuery) count++;
    if (sortBy && sortBy !== 'newest') count++;
    return count;
  }, [selectedCategory, sliderValue, hasDiscounts, searchQuery, sortBy]);

  const handleClearAll = useCallback(() => {
    setSelectedCategory(null);
    setSortBy('newest');
    useUIStore.getState().setSearchQuery('');
    setSliderValue([0, maxPriceRange]);
    setHasDiscounts(false);
  }, [setSelectedCategory, setSortBy, maxPriceRange]);

  return (
    <section id="products" className="py-12 sm:py-16 relative overflow-hidden">
      <div className="absolute inset-0 grid-bg-pattern opacity-40 pointer-events-none" />
      <div className="absolute -top-32 -end-32 w-64 h-64 bg-ecommerce-purple/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -start-32 w-64 h-64 bg-ecommerce-red/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-ecommerce-purple/10 text-ecommerce-purple text-xs font-semibold uppercase tracking-widest mb-3">
              <Grid3X3 size={12} />
              {t('homepage.featuredProducts.handpicked')}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-ecommerce-text-primary tracking-tight">
              {t('homepage.featuredProducts.title')}
            </h2>
            <p className="text-sm text-ecommerce-text-muted mt-1">{t('homepage.featuredProducts.subtitle')}</p>
            <div className="mt-4 flex items-center gap-2">
              <div className="h-px w-8 bg-ecommerce-border" />
              <div className="h-1.5 w-1.5 rounded-full bg-ecommerce-purple" />
              <div className="h-px w-8 bg-ecommerce-border" />
            </div>
          </div>
          <Link
            href={"/products"}
            className="inline-flex items-center justify-center whitespace-nowrap text-sm font-medium transition-all disabled:pointer-events-none 
            disabled:opacity-50 border bg-background shadow-xs hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50 px-4 py-2 shrink-0 rounded-xl border-ecommerce-purple text-ecommerce-purple hover:bg-ecommerce-purple/5 gap-2 h-10"
          >
            <SlidersHorizontal size={16} />
            {t('homepage.catalog.openCatalog')}
            {isRTL ? <ArrowLeft size={14} /> : <ArrowRight size={14} />}
          </Link>
        </div>

        {/* Active Filter Chips */}
        <AnimatePresence>
          {activeFilterCount > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6 overflow-hidden"
            >
              <div className="flex items-center gap-2 flex-wrap">
                {selectedCategory && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-ecommerce-red/10 text-ecommerce-red text-xs font-medium">
                    {t('homepage.common.category')}: {categories.find((c) => c.key === selectedCategory)?.name || selectedCategory}
                    <button type="button" onClick={() => setSelectedCategory(null)} className="hover:bg-ecommerce-red/20 rounded-full p-0.5 transition-colors"><X size={12} /></button>
                  </span>
                )}
                {searchQuery && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-ecommerce-red/10 text-ecommerce-red text-xs font-medium">
                    {t('homepage.common.searchPlaceholder').replace('...', '').replace('...', '')}: &quot;{searchQuery}&quot;
                    <button type="button" onClick={() => useUIStore.getState().setSearchQuery('')} className="hover:bg-ecommerce-red/20 rounded-full p-0.5 transition-colors"><X size={12} /></button>
                  </span>
                )}
                {sortBy && sortBy !== 'newest' && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-ecommerce-red/10 text-ecommerce-red text-xs font-medium">
                    {t('homepage.common.sortBy')}: {sortOptions.find(x => x.value == sortBy)?.label}
                    <button type="button" onClick={() => setSortBy('newest')} className="hover:bg-ecommerce-red/20 rounded-full p-0.5 transition-colors"><X size={12} /></button>
                  </span>
                )}
                {(sliderValue[0] > 0 || sliderValue[1] < maxPriceRange) && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-ecommerce-red/10 text-ecommerce-red text-xs font-medium">
                    {t('homepage.common.priceRange')}: {CurrencyViewer(sliderValue[0], shopCurrency)} –
                    {sliderValue[1] < maxPriceRange ? CurrencyViewer(sliderValue[1], shopCurrency) : CurrencyViewer(maxPriceRange, shopCurrency)}
                    <button onClick={handleClearPrice} className="hover:bg-ecommerce-red/20 rounded-full p-0.5 transition-colors"><X size={12} /></button>
                  </span>
                )}
                {hasDiscounts && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-ecommerce-red/10 text-ecommerce-red text-xs font-medium">
                    {t('homepage.shopPage.withDiscount')}
                    <button type="button" onClick={() => setHasDiscounts(false)} className="hover:bg-ecommerce-red/20 rounded-full p-0.5 transition-colors"><X size={12} /></button>
                  </span>
                )}
                <button type="button" onClick={handleClearAll} className="text-xs text-ecommerce-red hover:underline font-medium ms-1">
                  {t('homepage.common.clearAll')}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2 text-sm text-ecommerce-text-muted">
            <span>{t('homepage.common.showing')} <strong className="text-ecommerce-text-primary">{products.length}</strong> {products.length !== 1 ? t('homepage.common.products') : t('homepage.common.product')}</span>
            {hasNextPage && <span>{t('homepage.common.of')} {total}</span>}
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Button
              onClick={() => setShowFilters(!showFilters)}
              variant="outline"
              size="sm"
              className="md:hidden h-9 rounded-xl border-ecommerce-border gap-2 relative"
            >
              <Filter size={14} />
              {t('homepage.common.activeFilters').split('homepage. ').pop()}
              {activeFilterCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-ecommerce-red text-white text-[9px] font-bold flex items-center justify-center absolute -top-1 -end-1">
                  {activeFilterCount}
                </span>
              )}
            </Button>

            <Select value={sortBy} onValueChange={(v) => setSortBy(v as typeof sortBy)}>
              <SelectTrigger className="h-9 rounded-xl text-sm bg-white dark:bg-ecommerce-surface border-ecommerce-border">
                <SlidersHorizontal size={14} className="me-2 text-ecommerce-text-muted" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {sortOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value} className="text-sm">
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="hidden sm:flex items-center border border-ecommerce-border rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-2.5 transition-all duration-200 ${viewMode === 'grid' ? 'bg-ecommerce-red text-white shadow-sm' : 'text-ecommerce-text-muted hover:bg-ecommerce-surface-hover'}`}
                aria-label={t('homepage.common.grid')}
              >
                <Grid3X3 size={16} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`p-2.5 transition-all duration-200 ${viewMode === 'list' ? 'bg-ecommerce-red text-white shadow-sm' : 'text-ecommerce-text-muted hover:bg-ecommerce-surface-hover'}`}
                aria-label={t('homepage.common.list')}
              >
                <LayoutList size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Category Scroll */}
        <div className="mb-6 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
          <div className="flex gap-2 overflow-x-auto scrollbar-thin pb-2">
            <button
              type="button"
              onClick={() => handleCategoryClick(null)}
              className={`shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 border whitespace-nowrap ${!selectedCategory
                ? 'bg-ecommerce-red text-white border-ecommerce-red shadow-sm shadow-ecommerce-red/20'
                : 'bg-white dark:bg-ecommerce-surface text-ecommerce-text-secondary border-ecommerce-border hover:border-ecommerce-red/40 hover:text-ecommerce-red'
                }`}
            >
              {t('homepage.common.allCategories')}
            </button>
            {categories.map((cat) => (
              <button
                type="button"
                key={"cat-" + cat.id}
                onClick={() => handleCategoryClick(cat.key)}
                className={`shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 border whitespace-nowrap flex items-center gap-2 ${selectedCategory === cat.key
                  ? 'bg-ecommerce-red text-white border-ecommerce-red shadow-sm shadow-ecommerce-red/20'
                  : 'bg-white dark:bg-ecommerce-surface text-ecommerce-text-secondary border-ecommerce-border hover:border-ecommerce-red/40 hover:text-ecommerce-red'
                  }`}
              >
                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                {cat.name}
                <span className={`text-[10px] ${selectedCategory === cat.key ? 'text-white/70' : 'text-ecommerce-text-muted'}`}>
                  {cat.productsCount || 0}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Price Slider Filter */}
        <div className={`mb-6 ${showFilters ? 'block' : 'hidden md:block'}`}>
          <div className="p-3 rounded-xl bg-ecommerce-surface-hover/60 dark:bg-[#252836]/60 border border-ecommerce-border/60 space-y-3">
            <div style={{ maxWidth: "450px" }} className="p-3 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-ecommerce-text-muted uppercase tracking-wider">{t('homepage.common.priceRange')}</span>
                {(sliderValue[0] > 0 || sliderValue[1] < maxPriceRange) && (
                  <button
                    type="button"
                    onClick={handleClearPrice}
                    className="text-xs text-ecommerce-text-muted hover:text-ecommerce-red transition-colors flex items-center gap-1"
                  >
                    <X size={12} />
                    {t('homepage.common.clear')}
                  </button>
                )}
              </div>
              <PriceRangeSlider
                value={sliderValue}
                onValueChange={setSliderValue}
                onCommit={setSliderValue}
                min={0}
                max={maxPriceRange}
                step={STEP_PRICE}
                showDiscount
                discountChecked={hasDiscounts}
                onDiscountChange={(checked) => setHasDiscounts(checked)}
                discountLabel={t('homepage.shopPage.withDiscount')}
                className="w-full"
              />
            </div>
          </div>
        </div>

        {/* Skeleton State */}
        {isLoading && (
          <div className={viewMode === 'grid'
            ? getHomeProductGridClassName()
            : getProductListClassName()
          }>
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={"skeleton-" + i} className={`rounded-2xl border border-ecommerce-border overflow-hidden ${viewMode === 'list' ? 'flex' : ''}`}>
                <Skeleton className={viewMode === 'list' ? 'w-40 h-40 sm:w-48 sm:h-48 shrink-0' : 'aspect-square'} />
                <div className="p-4 space-y-3 flex-1">
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-3 w-24" />
                  <div className="flex justify-between pt-3 border-t border-ecommerce-border">
                    <Skeleton className="h-5 w-16" />
                    <Skeleton className="h-8 w-16 rounded-lg" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {isError && (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-full bg-ecommerce-red/10 flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">⚠️</span>
            </div>
            <h3 className="text-lg font-semibold text-ecommerce-text-primary">{t('homepage.common.noProductsFound')}</h3>
            <p className="text-sm text-ecommerce-text-muted mt-1">{t('homepage.common.pleaseTryAgain')}</p>
            <Button onClick={() => window.location.reload()} variant="outline" className="mt-4 rounded-xl">
              {t('homepage.common.retry')}
            </Button>
          </div>
        )}

        {/* Products Display */}
        {!isLoading && !isError && products.length > 0 && (
          <>
            <div className={
              viewMode === 'grid'
                ? getHomeProductGridClassName()
                : getProductListClassName()
            }>
              {products.map((product, index) => (
                <div key={"product-" + product.id} className="h-full">
                  {/* Render ProductListCard on mobile or when list view is active */}
                  <div className={viewMode === 'list' ? 'block h-full' : 'block h-full sm:hidden'}>
                    <ProductListCard product={product} index={index} />
                  </div>
                  {/* Render standard ProductCard on desktop/tablet when grid view is active */}
                  {viewMode === 'grid' && (
                    <div className="hidden h-full sm:block">
                      <ProductCard product={product} index={index} />
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Load More Button */}
            {hasNextPage && (
              <div className="mt-10 flex flex-col items-center gap-3">
                <p className="text-xs text-ecommerce-text-muted">
                  {t('homepage.common.showing')} {products.length} {t('homepage.common.of')} {total}{' '}
                  {t('homepage.common.products')}
                </p>
                <Button
                  onClick={() => fetchNextPage()}
                  disabled={isFetchingNextPage}
                  variant="outline"
                  className="h-11 gap-2 rounded-xl border-ecommerce-border px-8 font-medium text-ecommerce-text-secondary transition-all hover:scale-[1.02] hover:border-ecommerce-red hover:text-ecommerce-red active:scale-95 disabled:opacity-50"
                >
                  {isFetchingNextPage ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <ArrowDown size={16} />
                  )}
                  {isFetchingNextPage
                    ? t('homepage.common.loading')
                    : `${t('homepage.common.loadMore')} (${total - products.length} ${t('homepage.common.remaining')})`}
                </Button>
              </div>
            )}

            {/* Browse all products CTA */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.45 }}
              className="relative mt-12 overflow-hidden rounded-2xl border border-ecommerce-border bg-gradient-to-br from-ecommerce-surface via-white to-ecommerce-purple/5 p-6 sm:mt-14 sm:p-8 dark:from-ecommerce-surface dark:via-ecommerce-surface dark:to-ecommerce-purple/10"
            >
              <div className="pointer-events-none absolute -top-16 -end-16 h-40 w-40 rounded-full bg-ecommerce-red/10 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-12 -start-12 h-36 w-36 rounded-full bg-ecommerce-purple/10 blur-3xl" />

              <div className="relative flex flex-col items-center gap-5 text-center sm:flex-row sm:items-center sm:justify-between sm:text-start">
                <div className="max-w-md space-y-1.5">
                  <p className="text-xs font-semibold uppercase tracking-widest text-ecommerce-purple">
                    {t('homepage.featuredProducts.handpicked')}
                  </p>
                  <h3 className="text-xl font-bold tracking-tight text-ecommerce-text-primary sm:text-2xl">
                    {t('homepage.catalog.title')}
                  </h3>
                  <p className="text-sm text-ecommerce-text-muted">
                    {t('homepage.catalog.subtitle')}
                  </p>
                </div>

                <Link
                  href="/products"
                  className="group relative inline-flex h-12 w-full items-center justify-center gap-2.5 overflow-hidden rounded-xl bg-ecommerce-red px-7 text-sm font-semibold text-white shadow-lg shadow-ecommerce-red/25 transition-all hover:scale-[1.02] hover:bg-ecommerce-red/90 hover:shadow-ecommerce-red/35 active:scale-[0.98] sm:w-auto"
                >
                  <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                  <PackageSearch size={17} className="relative shrink-0" />
                  <span className="relative">{t('homepage.catalog.openCatalog')}</span>
                  {isRTL ? (
                    <ArrowLeft
                      size={16}
                      className="relative shrink-0 transition-transform duration-300 group-hover:-translate-x-0.5"
                    />
                  ) : (
                    <ArrowRight
                      size={16}
                      className="relative shrink-0 transition-transform duration-300 group-hover:translate-x-0.5"
                    />
                  )}
                </Link>
              </div>
            </motion.div>
          </>
        )}

        {/* Empty State */}
        {!isLoading && !isError && products.length === 0 && (
          <div className="text-center py-16">
            <div className="w-20 h-20 rounded-full bg-ecommerce-surface-hover dark:bg-ecommerce-surface flex items-center justify-center mx-auto mb-5">
              <PackageSearch size={32} className="text-ecommerce-text-muted" />
            </div>
            <h3 className="text-lg font-semibold text-ecommerce-text-primary">{t('homepage.common.noProductsFound')}</h3>
            <p className="text-sm text-ecommerce-text-muted mt-2 max-w-sm mx-auto">
              {searchQuery
                ? t('homepage.common.noProductsDesc', { query: searchQuery })
                : t('homepage.common.noProductsFilterDesc')}
            </p>
            {(selectedCategory || sliderValue[0] > 0 || sliderValue[1] < 20000000 || searchQuery || hasDiscounts || (sortBy && sortBy !== 'newest')) && (
              <Button
                onClick={handleClearAll}
                variant="outline"
                className="mt-5 rounded-xl border-ecommerce-border hover:border-ecommerce-red hover:text-ecommerce-red gap-2 transition-colors"
              >
                <X size={14} />
                {t('homepage.common.clearAll')}
              </Button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}