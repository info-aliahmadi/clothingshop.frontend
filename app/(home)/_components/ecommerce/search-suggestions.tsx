'use client';

import {useShopSettings} from '@root/app/ShopSettingsProvider';
import {useState, useEffect, useRef, useCallback} from 'react';
import {useRouter} from 'next/navigation';
import {Search, Clock, TrendingUp, ArrowRight, AlertCircle, Loader2} from 'lucide-react';
import {useUIStore} from '../../_lib/store';
import {motion, AnimatePresence} from 'framer-motion';
import {useTranslations} from 'next-intl';
import HomePageService from '../../_services/HomePageService';
import CONFIG from '@root/config';
import ProductDisplayModel from '../../_types/Product/ProductDisplayModel';
import CurrencyViewer from '@root/utils/CurrencyViewer';
import {productPath} from '../../_lib/utils';

interface RecentSearch {
  query: string;
  timestamp: number;
}

interface SearchResult {
  id: string;
  slug?: string;
  name: string;
  price: number;
  currencyType: number;
  image: string;
  category: {name: string; slug?: string; color?: string};
  rating: number;
  reviewCount: number;
}

const MAX_RECENT = 5;
const STORAGE_KEY = 'ecommerce-recent-searches';
const SEARCH_DEBOUNCE_MS = 350;

export type SearchSuggestionsProps = {
  isOpen: boolean;
  onClose: () => void;
  /** Controlled query. Falls back to UI store when omitted. */
  query?: string;
  onQueryChange?: (query: string) => void;
  /**
   * Called when user submits a text search (Enter / "Search for…").
   * Defaults to navigating to `/products?search=…`.
   */
  onSearchSubmit?: (query: string) => void;
  /**
   * Called when user picks a product suggestion.
   * Defaults to navigating to `/products/{slug}` (or id fallback).
   */
  onProductSelect?: (productKey: string, name: string) => void;
};

export function SearchSuggestions({
  isOpen,
  onClose,
  query: controlledQuery,
  onQueryChange,
  onSearchSubmit,
  onProductSelect,
}: SearchSuggestionsProps) {
  const {currencyType: shopCurrency} = useShopSettings();
  const t = useTranslations();
  const router = useRouter();
  const storeQuery = useUIStore((s) => s.searchQuery);
  const setStoreQuery = useUIStore((s) => s.setSearchQuery);

  const isControlled = controlledQuery !== undefined;
  const searchQuery = isControlled ? controlledQuery : storeQuery;
  const setSearchQuery = useCallback(
    (value: string) => {
      if (isControlled) {
        onQueryChange?.(value);
      } else {
        setStoreQuery(value);
      }
    },
    [isControlled, onQueryChange, setStoreQuery],
  );

  const [recentSearches, setRecentSearches] = useState<RecentSearch[]>([]);
  const [popularTerms, setPopularTerms] = useState<string[]>(CONFIG.POPULAR_TERMS);
  const [keywordSuggestions, setKeywordSuggestions] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  /** True only after a request for the current query has finished */
  const [hasCompletedSearch, setHasCompletedSearch] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const requestIdRef = useRef(0);

  // Fetch dynamic popular terms when dropdown opens
  useEffect(() => {
    if (!isOpen) return;
    let isCancelled = false;
    const service = new HomePageService();
    service.getPopularSearchTerms(6).then((res) => {
      if (!isCancelled && res.succeeded && res.data && res.data.length > 0) {
        setPopularTerms(res.data);
      }
    }).catch(() => {
      /* fallback to default */
    });
    return () => {
      isCancelled = true;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      setActiveIndex(-1);
      setIsSearching(false);
    }
  }, [isOpen]);

  useEffect(() => {
    setActiveIndex(-1);
  }, [searchQuery]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setRecentSearches(JSON.parse(stored));
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      return;
    }

    if (debounceRef.current) clearTimeout(debounceRef.current);

    const query = searchQuery.trim();
    if (query.length < 2) {
      requestIdRef.current += 1;
      setResults([]);
      setKeywordSuggestions([]);
      setIsSearching(false);
      setHasCompletedSearch(false);
      return;
    }

    // Enter pending state immediately — never flash "no results" while waiting
    setIsSearching(true);
    setHasCompletedSearch(false);

    debounceRef.current = setTimeout(async () => {
      const requestId = ++requestIdRef.current;
      try {
        const service = new HomePageService();
        const [result, suggestionsRes] = await Promise.all([
          service.searchProducts(query),
          service.getSearchSuggestions(query, 4).catch(() => null),
        ]);
        if (requestId !== requestIdRef.current) return;

        if (suggestionsRes && suggestionsRes.succeeded && suggestionsRes.data) {
          setKeywordSuggestions(suggestionsRes.data.filter((s) => s.toLowerCase() !== query.toLowerCase()));
        } else {
          setKeywordSuggestions([]);
        }

        if (result.succeeded && result.data?.items) {
          const mapped: SearchResult[] = result.data.items.map(
            (product: ProductDisplayModel) => {
              const price =
                product.variants.length > 0
                  ? Math.min(...product.variants.map((v) => v.sellPrice))
                  : 0;
              const image =
                product.imagePaths && product.imagePaths.length > 0
                  ? CONFIG.API_BASEPATH + '/' + product.imagePaths[0]
                  : CONFIG.UNKNOWN_IMAGE_BASEPATH;
              const category =
                product.categories.length > 0
                  ? {
                      name: product.categories[0].name,
                      color: product.categories[0].color,
                    }
                  : {name: ''};
              const reviewCount = product.approvedTotalReviews;
              const rating =
                reviewCount > 0 ? product.approvedRatingSum / reviewCount : 0;
              return {
                id: String(product.id),
                slug: product.slug,
                name: product.name,
                price,
                currencyType: product.currencyType,
                image,
                category,
                rating,
                reviewCount,
              };
            },
          );
          setResults(mapped);
        } else {
          setResults([]);
        }
      } catch {
        if (requestId !== requestIdRef.current) return;
        setResults([]);
      } finally {
        if (requestId === requestIdRef.current) {
          setIsSearching(false);
          setHasCompletedSearch(true);
        }
      }
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [searchQuery, isOpen]);

  const addRecentSearch = (query: string) => {
    const updated: RecentSearch[] = [
      {query, timestamp: Date.now()},
      ...recentSearches.filter(
        (r) => r.query.toLowerCase() !== query.toLowerCase(),
      ),
    ].slice(0, MAX_RECENT);
    setRecentSearches(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      /* ignore */
    }
  };

  const handleSelect = (query: string) => {
    addRecentSearch(query);
    setActiveIndex(-1);
    setSearchQuery(query);
    onClose();
    if (onSearchSubmit) {
      onSearchSubmit(query);
    } else {
      router.push(`/products?search=${encodeURIComponent(query)}`);
    }
  };

  const handleProductClick = (product: SearchResult) => {
    addRecentSearch(product.name);
    setActiveIndex(-1);
    setSearchQuery(product.name);
    onClose();
    const path = productPath({
      id: Number(product.id),
      slug: product.slug,
    });
    if (onProductSelect) {
      onProductSelect(product.slug || product.id, product.name);
    } else {
      router.push(path);
    }
  };

  const handleSearchForQuery = () => {
    const query = searchQuery.trim();
    if (!query) return;
    addRecentSearch(query);
    setActiveIndex(-1);
    onClose();
    if (onSearchSubmit) {
      onSearchSubmit(query);
    } else {
      router.push(`/products?search=${encodeURIComponent(query)}`);
    }
  };

  const trimmedQuery = searchQuery.trim();
  const showSuggestions =
    trimmedQuery.length >= 2 && (results.length > 0 || isSearching);
  const showNoResults =
    trimmedQuery.length >= 2 &&
    hasCompletedSearch &&
    !isSearching &&
    results.length === 0;
  const showRecent =
    !showSuggestions &&
    !showNoResults &&
    trimmedQuery.length === 0 &&
    recentSearches.length > 0;
  const showPopular = !showSuggestions && !showNoResults && !showRecent;

  const suggestionCount = showSuggestions && !isSearching ? results.length : 0;
  const hasSearchLink = trimmedQuery.length >= 2;
  const totalNavItems = showSuggestions
    ? suggestionCount + (hasSearchLink ? 1 : 0)
    : showRecent
      ? recentSearches.length
      : showPopular
        ? popularTerms.length
        : 0;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => Math.min(prev + 1, totalNavItems - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => Math.max(prev - 1, -1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (showSuggestions) {
        if (activeIndex >= 0 && activeIndex < suggestionCount) {
          handleProductClick(results[activeIndex]);
        } else if (
          (activeIndex === suggestionCount || activeIndex < 0) &&
          hasSearchLink
        ) {
          handleSearchForQuery();
        }
      } else if (showRecent && activeIndex >= 0 && activeIndex < recentSearches.length) {
        handleSelect(recentSearches[activeIndex].query);
      } else if (
        showPopular &&
        activeIndex >= 0 &&
        activeIndex < popularTerms.length
      ) {
        handleSelect(popularTerms[activeIndex]);
      } else if (hasSearchLink) {
        handleSearchForQuery();
      }
      setActiveIndex(-1);
    } else if (e.key === 'Escape') {
      onClose();
      setActiveIndex(-1);
    }
  };

  const clearRecent = () => {
    setRecentSearches([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  };

  if (!isOpen) return null;

  return (
    <motion.div
      ref={containerRef}
      onKeyDown={handleKeyDown}
      className="search-dropdown absolute top-full start-0 end-0 mt-2 bg-white dark:bg-ecommerce-surface rounded-xl shadow-xl border border-ecommerce-border overflow-hidden z-50">
      {showSuggestions && (
        <div className="py-2 max-h-96 overflow-y-auto scrollbar-thin">
          <div className="px-4 py-1.5 flex items-center justify-between gap-2">
            <p className="text-[10px] font-semibold text-ecommerce-text-muted uppercase tracking-wider">
              {isSearching
                ? t('homepage.searchSuggestions.searching')
                : t('homepage.searchSuggestions.resultsCount', {
                    count: results.length,
                  })}
            </p>
            {isSearching && (
              <Loader2
                size={12}
                className="animate-spin text-ecommerce-text-muted"
              />
            )}
          </div>

          {!isSearching && keywordSuggestions.length > 0 && (
            <div className="px-3 pb-2 pt-1 flex flex-wrap gap-1.5 border-b border-ecommerce-border/60">
              {keywordSuggestions.map((kw) => (
                <button
                  type="button"
                  key={kw}
                  onClick={() => handleSelect(kw)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-ecommerce-surface-hover text-xs text-ecommerce-text-secondary hover:bg-ecommerce-red/10 hover:text-ecommerce-red transition-colors">
                  <Search size={11} className="text-ecommerce-text-muted" />
                  <span>{kw}</span>
                </button>
              ))}
            </div>
          )}

          {!isSearching &&
            results.map((item, index) => (
              <button
                type="button"
                key={item.id}
                onClick={() => handleProductClick(item)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 ${index === activeIndex ? 'bg-ecommerce-surface-hover ring-1 ring-ecommerce-red/20 ring-inset' : ''} hover:bg-ecommerce-surface-hover transition-colors text-start group`}>
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-8 h-8 rounded-lg object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-ecommerce-text-primary truncate group-hover:text-ecommerce-red transition-colors">
                    {item.name}
                  </p>
                  <p className="text-[11px] text-ecommerce-text-muted">
                    {item.category.name} ·{' '}
                    {CurrencyViewer(item.price, item.currencyType || shopCurrency)}
                  </p>
                </div>
              </button>
            ))}

          {isSearching && (
            <div className="px-4 py-6 flex flex-col items-center gap-2 text-ecommerce-text-muted">
              <Loader2 size={20} className="animate-spin" />
              <p className="text-xs">{t('homepage.searchSuggestions.searching')}</p>
            </div>
          )}

          {hasSearchLink && !isSearching && (
            <button
              type="button"
              onClick={handleSearchForQuery}
              className={`w-full flex items-center gap-3 px-4 py-2.5 border-t border-ecommerce-border ${activeIndex === suggestionCount ? 'bg-ecommerce-surface-hover ring-1 ring-ecommerce-red/20 ring-inset' : ''} hover:bg-ecommerce-surface-hover transition-colors text-start group`}>
              <Search size={14} className="text-ecommerce-text-muted shrink-0" />
              <span className="text-sm text-ecommerce-red font-medium flex items-center gap-1">
                {t('homepage.searchSuggestions.searchFor', {query: searchQuery})}
                <ArrowRight size={12} />
              </span>
            </button>
          )}
        </div>
      )}

      <AnimatePresence>
        {showNoResults && (
          <motion.div
            initial={{opacity: 0, y: -4}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: -4}}
            transition={{duration: 0.2}}
            className="py-8 px-4 text-center">
            <AlertCircle
              size={28}
              className="text-ecommerce-text-muted mx-auto mb-3"
            />
            <p className="text-sm font-medium text-ecommerce-text-primary mb-1">
              {t('homepage.searchSuggestions.noResults')}
            </p>
            <p className="text-xs text-ecommerce-text-muted max-w-[240px] mx-auto">
              {t('homepage.searchSuggestions.tryDifferent')}
            </p>
            <div className="flex flex-wrap gap-2 justify-center mt-4">
              {popularTerms.slice(0, 4).map((term) => (
                <button
                  type="button"
                  key={term}
                  onClick={() => handleSelect(term)}
                  className="px-3 py-1.5 rounded-full bg-ecommerce-surface-hover text-xs text-ecommerce-text-secondary hover:bg-ecommerce-red/10 hover:text-ecommerce-red transition-colors">
                  {term}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {showRecent && (
        <div className="py-2">
          <div className="px-4 py-1.5 flex items-center justify-between">
            <p className="text-[10px] font-semibold text-ecommerce-text-muted uppercase tracking-wider">
              {t('homepage.searchSuggestions.recentSearches')}
            </p>
            <button
              type="button"
              onClick={clearRecent}
              className="text-[10px] text-ecommerce-red hover:underline">
              {t('homepage.common.clear')}
            </button>
          </div>
          {recentSearches.map((recent, index) => (
            <button
              type="button"
              key={recent.query}
              onClick={() => handleSelect(recent.query)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 ${index === activeIndex ? 'bg-ecommerce-surface-hover' : ''} hover:bg-ecommerce-surface-hover transition-colors text-start`}>
              <Clock size={14} className="text-ecommerce-text-muted shrink-0" />
              <span className="text-sm text-ecommerce-text-secondary">
                {recent.query}
              </span>
            </button>
          ))}
        </div>
      )}

      {showPopular && (
        <div className="py-2">
          <div className="px-4 py-1.5">
            <p className="text-[10px] font-semibold text-ecommerce-text-muted uppercase tracking-wider">
              {t('homepage.searchSuggestions.trendingSearches')}
            </p>
          </div>
          {popularTerms.map((term, index) => (
            <button
              type="button"
              key={term}
              onClick={() => handleSelect(term)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 ${index === activeIndex ? 'bg-ecommerce-surface-hover' : ''} hover:bg-ecommerce-surface-hover transition-colors text-start`}>
              <TrendingUp
                size={14}
                className="text-ecommerce-text-muted shrink-0"
              />
              <span className="text-sm text-ecommerce-text-secondary">{term}</span>
            </button>
          ))}
        </div>
      )}

      {!showNoResults && (
        <div className="border-t border-ecommerce-border px-4 py-2.5 bg-ecommerce-surface-hover/50">
          <p className="text-[11px] text-ecommerce-text-muted">
            <kbd className="px-1.5 py-0.5 rounded bg-ecommerce-surface border border-ecommerce-border text-[10px] font-mono">
              ↑↓
            </kbd>{' '}
            {t('homepage.searchSuggestions.navigate')}
            {' · '}
            <kbd className="px-1.5 py-0.5 rounded bg-ecommerce-surface border border-ecommerce-border text-[10px] font-mono">
              Enter
            </kbd>{' '}
            {t('homepage.searchSuggestions.select')}
            {' · '}
            <kbd className="px-1.5 py-0.5 rounded bg-ecommerce-surface border border-ecommerce-border text-[10px] font-mono">
              Esc
            </kbd>{' '}
            {t('homepage.common.close').toLowerCase()}
          </p>
        </div>
      )}
    </motion.div>
  );
}
