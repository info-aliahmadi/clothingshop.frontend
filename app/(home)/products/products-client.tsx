'use client';

import { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import { useSearchParams, usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ProductCard } from '../_components/ecommerce/product-card';
import { Header } from '../_components/ecommerce/header';
import { Footer } from '../_components/ecommerce/footer';
import { SearchSuggestions } from '../_components/ecommerce/search-suggestions';
import HomePageService from '../_services/HomePageService';
import ProductDisplayModel from '../_types/Product/ProductDisplayModel';
import ProductFilterModel from '../_types/Product/ProductFilterModel';
import ProductTags from '@root/app/types/enums/ProductTags';
import SortingType, { SortOption } from '@root/app/types/enums/SortingType';
import DateFilterEnum from '@root/app/types/enums/DateFilter';

import { Button } from '../_components/ui/button';
import { Badge } from '../_components/ui/badge';
import { Checkbox } from '../_components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '../_components/ui/radio-group';
import { Input } from '../_components/ui/input';
import { Label } from '../_components/ui/label';
import { Skeleton } from '../_components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../_components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '../_components/ui/sheet';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '../_components/ui/breadcrumb';
import { ScrollArea } from '../_components/ui/scroll-area';
import {
  Search,
  SlidersHorizontal,
  X,
  Grid3X3,
  LayoutList,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  PackageSearch,
  ChevronLeft,
  ChevronRight,
  Home,
  Baby,
} from 'lucide-react';
import ProductListCard from '../_components/ecommerce/product-list';
import { PriceRangeSlider } from '../_components/shared/price-range-slider';
import AttributeType from '@root/app/types/enums/AttributeType';
import CurrencyViewer from '@root/utils/CurrencyViewer';
import CONFIG from '@root/config';
import {INPUT_LIMITS} from '../_lib/input-limits';
import {
  getProductGridClassName,
  getProductListClassName,
} from '../_lib/product-grid-columns';

// ── Types ──────────────────────────────────────────────
type StockFilter = 'all' | 'inStock' | 'outOfStock';
type DateFilter = 'all' | 'today' | 'thisWeek' | 'thisMonth' | 'last3Months' | 'last6Months' | 'thisYear';
type ViewMode = 'grid' | 'list';

interface FilterState {
  search: string;
  categories: string[];
  brands: number[];
  appliedMinPrice: string;
  appliedMaxPrice: string;
  discount?: boolean;
  stock: StockFilter;
  dateAdded: DateFilter;
  tags: number[];
  attributes: string[];
  sort: SortOption;
  viewMode: ViewMode;
  page: number;
  perPage: number;
}

const DEFAULT_FILTERS: FilterState = {
  search: '',
  categories: [],
  brands: [],
  appliedMinPrice: '',
  appliedMaxPrice: '',
  discount: undefined,
  stock: 'all',
  dateAdded: 'all',
  tags: [],
  attributes: [],
  sort: 'newest',
  viewMode: 'grid',
  page: 1,
  perPage: CONFIG.PRODUCTS_PER_PAGE,
};

function getDefaultFilters(): FilterState {
  return {
    ...DEFAULT_FILTERS,
    viewMode: 'grid',
  };
}

const PER_PAGE_OPTIONS = [CONFIG.PRODUCTS_PER_PAGE, 24, 36, 48];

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

const DATE_FILTER_MAP: Record<DateFilter, DateFilterEnum> = {
  'all': DateFilterEnum.AllTime,
  'today': DateFilterEnum.Today,
  'thisWeek': DateFilterEnum.ThisWeek,
  'thisMonth': DateFilterEnum.ThisMonth,
  'last3Months': DateFilterEnum.Last3Months,
  'last6Months': DateFilterEnum.Last6Months,
  'thisYear': DateFilterEnum.ThisYear,
};

// ── URL Sync Helpers ──────────────────────────────────
function filtersToParams(filters: FilterState): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.search) params.set('search', filters.search);
  if (filters.categories.length > 0) params.set('categories', filters.categories.join(','));
  if (filters.brands.length > 0) params.set('brands', filters.brands.join(','));
  if (filters.appliedMinPrice) params.set('minPrice', filters.appliedMinPrice);
  if (filters.appliedMaxPrice) params.set('maxPrice', filters.appliedMaxPrice);
  if (filters.discount) params.set('discount', '1');
  if (filters.stock !== 'all') params.set('stock', filters.stock);
  if (filters.dateAdded !== 'all') params.set('date', filters.dateAdded);
  if (filters.tags.length > 0) params.set('tags', filters.tags.join(','));
  if (filters.attributes.length > 0) params.set('attributes', filters.attributes.join(','));
  if (filters.sort !== 'newest') params.set('sort', filters.sort);
  if (filters.viewMode !== 'grid') params.set('view', filters.viewMode);
  if (filters.page > 1) params.set('page', String(filters.page));
  if (filters.perPage !== DEFAULT_FILTERS.perPage) {
    params.set('perPage', String(filters.perPage));
  }
  return params;
}

function paramsToFilters(params: URLSearchParams): Partial<FilterState> {
  const partial: Partial<FilterState> = {};
  const search = params.get('search');
  if (search) partial.search = search;
  const categories = params.get('categories');
  if (categories) partial.categories = categories.split(',').filter(Boolean);
  const brands = params.get('brands');
  if (brands) partial.brands = brands.split(',').map(Number).filter(Boolean);
  const minPrice = params.get('minPrice');
  if (minPrice) partial.appliedMinPrice = minPrice;
  const maxPrice = params.get('maxPrice');
  if (maxPrice) partial.appliedMaxPrice = maxPrice;
  if (params.get('discount') === '1') partial.discount = true;
  const stock = params.get('stock');
  if (stock && stock !== 'all') partial.stock = stock as StockFilter;
  const date = params.get('date');
  if (date && date !== 'all') partial.dateAdded = date as DateFilter;
  const tags = params.get('tags');
  if (tags) partial.tags = tags.split(',').map(Number).filter(Boolean);
  const attributes = params.get('attributes');
  if (attributes) partial.attributes = attributes.split(',');
  const sort = params.get('sort');
  if (sort) partial.sort = sort as SortOption;
  const view = params.get('view');
  if (view) partial.viewMode = view as ViewMode;
  const page = params.get('page');
  if (page) partial.page = Math.max(1, Number(page));
  const perPage = params.get('perPage');
  if (perPage) partial.perPage = Number(perPage);
  return partial;
}

const DEFAULT_MAX_PRICE = 200_000_000;
const STEP_PRICE = 50_000;
// ── Main Component ────────────────────────────────────
function ProductsPageContent() {

  const t = useTranslations();
  const homePageService = new HomePageService();
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const initializedRef = useRef(false);

  const [filters, setFilters] = useState<FilterState>(() => {
    const urlFilters = paramsToFilters(searchParams);
    return { ...getDefaultFilters(), ...urlFilters };
  });
  const [searchInput, setSearchInput] = useState(filters.search);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [sliderValue, setSliderValue] = useState<[number, number]>([
    Number(filters.appliedMinPrice) || 0,
    Number(filters.appliedMaxPrice) || DEFAULT_MAX_PRICE,
  ]);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    categoriesFilter: true,
    priceRange: true,
    ageRangeAttributes: true,
    sizeAttributes: false,
    colorAttributes: false,
    occasionAttributes: false,
    genderAttributes: false,
    brand: false,
    tags: false,
    stock: false,
  });

  // Sync filters to URL
  useEffect(() => {
    if (!initializedRef.current) {
      initializedRef.current = true;
      return;
    }
    const params = filtersToParams(filters);
    const queryString = params.toString();
    const newUrl = queryString ? `${pathname}?${queryString}` : pathname;
    const currentUrl = `${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;
    if (newUrl === currentUrl) return;
    router.replace(newUrl, { scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- router identity is stable from next/navigation
  }, [filters, pathname, searchParams]);

  // Scroll to top on page change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [filters.page]);

  const applySearchFilter = useCallback((query: string) => {
    const next = query.trim();
    setSearchInput(next);
    setFilters((prev) => {
      if (prev.search === next) return prev;
      return { ...prev, search: next, page: 1 };
    });
  }, []);

  // Debounce applying search to product grid (autocomplete can submit immediately)
  useEffect(() => {
    clearTimeout(searchDebounceRef.current);
    searchDebounceRef.current = setTimeout(() => {
      setFilters((prev) => {
        if (prev.search === searchInput) return prev;
        return { ...prev, search: searchInput, page: 1 };
      });
    }, 500);
    return () => clearTimeout(searchDebounceRef.current);
  }, [searchInput]);

  // ── Fetch categories ────────────────────────────────
  const { data: categoriesData = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const result = await homePageService.getAllCategories();
      return result.succeeded ? result.data ?? [] : [];
    },
    staleTime: 60_000,
  });

  // ── Fetch all Brands (manufacturers) ─────────
  const { data: brandsData = [] } = useQuery({
    queryKey: ['all-brands'],
    queryFn: async () => {
      const result = await homePageService.getAllManufacturers();
      return result.succeeded ? result?.data ?? [] : [];
    },
    staleTime: 60_000,
  });


  // ── Fetch all age range attribute ─────────
  const { data: ageRangeAttributes = [] } = useQuery({
    queryKey: ['all-products-ageRange-attributes'],
    queryFn: async () => {
      const result = await homePageService.getProductAttributesByType([AttributeType.AgeRange]);
      return result.succeeded ? result?.data ?? [] : [];
    },
    staleTime: 60_000,
  });

  // ── Fetch all size attribute ─────────
  const { data: sizeAttributes = [] } = useQuery({
    queryKey: ['all-products-size-attributes'],
    queryFn: async () => {
      const result = await homePageService.getProductAttributesByType([AttributeType.Size]);
      return result.succeeded ? result?.data ?? [] : [];
    },
    staleTime: 60_000,
  });

  // ── Fetch all Color attribute ─────────
  const { data: colorAttributes = [] } = useQuery({
    queryKey: ['all-products-color-attributes'],
    queryFn: async () => {
      const result = await homePageService.getProductAttributesByType([AttributeType.Color]);
      return result.succeeded ? result?.data ?? [] : [];
    },
    staleTime: 60_000,
  });

  // ── Fetch all Occasion attribute ─────────
  const { data: occasionAttributes = [] } = useQuery({
    queryKey: ['all-products-occasion-attributes'],
    queryFn: async () => {
      const result = await homePageService.getProductAttributesByType([AttributeType.Occasion]);
      return result.succeeded ? result?.data ?? [] : [];
    },
    staleTime: 60_000,
  });

  // ── Fetch all Gender attribute ─────────
  const { data: genderAttributes = [] } = useQuery({
    queryKey: ['all-products-gender-attributes'],
    queryFn: async () => {
      const result = await homePageService.getProductAttributesByType([AttributeType.Gender]);
      return result.succeeded ? result?.data ?? [] : [];
    },
    staleTime: 60_000,
  });


  // ── Fetch all tags (for tag extraction) ─────────
  const { data: tagsData = [] } = useQuery({
    queryKey: ['all-products-tags'],
    queryFn: async () => {
      const result = await homePageService.getProductTags();
      return result.succeeded ? result?.data ?? [] : [];
    },
    staleTime: 60_000,
  });



  // ── Resolve selected category IDs ───────────────────
  const selectedCategoryIds = useMemo(() => {
    if (filters.categories.length === 0) return undefined;
    return filters.categories
      .map((slug) => categoriesData.find((c) => c.key === slug)?.id)
      .filter((id): id is number => id !== undefined);
  }, [filters.categories, categoriesData]);

  // ── Build ProductFilterModel ────────────────────────
  const filter = useMemo((): ProductFilterModel => {
    return {
      pageIndex: filters.page,
      pageSize: filters.perPage,
      searchInput: filters.search,
      categoryIds: selectedCategoryIds,
      manufacturerIds: filters.brands.length > 0 ? filters.brands : undefined,
      sorting: SORT_MAP[filters.sort],
      fromSellUnitPrice: filters.appliedMinPrice ? Number(filters.appliedMinPrice) : undefined,
      toSellUnitPrice: filters.appliedMaxPrice ? Number(filters.appliedMaxPrice) : undefined,
      hasDiscounts: filters.discount ? true : undefined,
      hasStockQuantity: filters.stock === 'inStock' ? true : filters.stock === 'outOfStock' ? false : undefined,
      dateFilter: DATE_FILTER_MAP[filters.dateAdded],
      productTagIds: filters.tags.length > 0 ? filters.tags as ProductTags[] : undefined,
      attributeKeys: filters.attributes.length > 0 ? filters.attributes : undefined,
    };
  }, [filters, selectedCategoryIds]);

  const { data, isLoading, isFetching, isPlaceholderData } = useQuery({
    queryKey: ['products', filter],
    queryFn: async () => {
      const result = await homePageService.getProducts(filter);
      if (!result.succeeded) throw new Error(result.message ?? 'Failed to load products');
      return result.data;
    },
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  const allProducts = data?.items ?? [];
  const total = data?.totalItems ?? 0;
  const maxPriceRange = data?.maxRange ?? 0;
  const totalPages = data?.totalPages ?? Math.max(1, Math.ceil(total / filters.perPage));

  const products = allProducts;
  const showInitialLoading = isLoading && !data;
  const showEmptyResults = !showInitialLoading && !isFetching && products.length === 0;
  const showGridRefreshing = isFetching && isPlaceholderData;

  // Sync slider and inputs when filters change externally (reset, URL change)
  useEffect(() => {
    setSliderValue([
      Number(filters.appliedMinPrice) || 0,
      Number(filters.appliedMaxPrice) || maxPriceRange,
    ]);
    setSearchInput(filters.search);
  }, [filters.appliedMinPrice, filters.appliedMaxPrice, filters.search, maxPriceRange]);


  // ── Filter helpers ──────────────────────────────────
  const updateFilter = useCallback(
    <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
      setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
    },
    [],
  );

  const handleSliderCommit = useCallback(([min, max]: [number, number]) => {
    const minStr = min > 0 ? String(min) : '';
    const maxStr = max < maxPriceRange ? String(max) : '';
    setFilters((p) => ({
      ...p,
      appliedMinPrice: minStr,
      appliedMaxPrice: maxStr,
      page: 1,
    }));
  }, [maxPriceRange]);

  const handleDiscountChange = useCallback((checked: boolean) => {
    updateFilter('discount', checked ? true : undefined);
  }, [updateFilter]);

  const toggleCategory = useCallback((slug: string) => {
    setFilters((prev) => {
      const cats = prev.categories.includes(slug)
        ? prev.categories.filter((c) => c !== slug)
        : [...prev.categories, slug];
      return { ...prev, categories: cats, page: 1 };
    });
  }, []);

  const toggleTag = useCallback((tagId: number) => {
    setFilters((prev) => {
      const tags = prev.tags.includes(tagId)
        ? prev.tags.filter((t) => t !== tagId)
        : [...prev.tags, tagId];
      return { ...prev, tags, page: 1 };
    });
  }, []);

  const toggleAttribute = useCallback((attrKey: string) => {
    setFilters((prev) => {
      const attributes = prev.attributes.includes(attrKey)
        ? prev.attributes.filter((a) => a !== attrKey)
        : [...prev.attributes, attrKey];
      return { ...prev, attributes, page: 1 };
    });
  }, []);

  const toggleBrand = useCallback((brandId: number) => {
    setFilters((prev) => {
      const brands = prev.brands.includes(brandId)
        ? prev.brands.filter((b) => b !== brandId)
        : [...prev.brands, brandId];
      return { ...prev, brands, page: 1 };
    });
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(getDefaultFilters());
    setSearchInput('');
  }, []);

  // ── Active filter count ─────────────────────────────
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.search) count++;
    if (filters.categories.length > 0) count++;
    if (filters.brands.length > 0) count++;
    if (filters.appliedMinPrice || filters.appliedMaxPrice) count++;
    if (filters.discount) count++;
    if (filters.stock !== 'all') count++;
    if (filters.dateAdded !== 'all') count++;
    if (filters.tags.length > 0) count++;
    if (filters.attributes.length > 0) count++;
    return count;
  }, [filters]);

  // ── Active filter chips ─────────────────────────────
  const activeFilterChips = useMemo(() => {
    const chips: { key: string; label: string; onRemove: () => void }[] = [];
    if (filters.search)
      chips.push({
        key: 'search',
        label: filters.search,
        onRemove: () => updateFilter('search', ''),
      });
    filters.categories.forEach((slug) => {
      const cat = categoriesData.find((c) => c.key === slug);
      chips.push({
        key: `cat-${cat?.key}`,
        label: cat ? cat.name : slug,
        onRemove: () => toggleCategory(slug),
      });
    });
    filters.brands.forEach((brandId) => {
      const brand = brandsData?.find((b) => b.id === brandId);
      chips.push({
        key: `brand-${brandId}`,
        label: brand?.name ?? String(brandId),
        onRemove: () => toggleBrand(brandId),
      });
    });
    if (filters.appliedMinPrice || filters.appliedMaxPrice) {
      const min = filters.appliedMinPrice || 0;
      const max = filters.appliedMaxPrice || DEFAULT_MAX_PRICE;
      chips.push({
        key: 'price',
        label: `${CurrencyViewer(Number(min), CONFIG.DEFAULT_CURRENCY)} - ${CurrencyViewer(Number(max), CONFIG.DEFAULT_CURRENCY)}`,

        onRemove: () =>
          setFilters((p) => ({
            ...p,
            appliedMinPrice: '',
            appliedMaxPrice: '',
            page: 1,
          })),
      });
    }
    if (filters.discount && filters.discount === true) {
      const label =
        filters.discount === true
          ? t('homepage.shopPage.withDiscount')
          : '';
      chips.push({
        key: 'discount',
        label,
        onRemove: () => updateFilter('discount', true),
      });
    }
    if (filters.stock !== 'all') {
      const label =
        filters.stock === 'inStock'
          ? t('homepage.shopPage.inStockOnly')
          : t('homepage.shopPage.outOfStockOnly');
      chips.push({
        key: 'stock',
        label,
        onRemove: () => updateFilter('stock', 'all'),
      });
    }
    if (filters.dateAdded !== 'all') {
      const dateLabels: Record<string, string> = {
        today: t('homepage.shopPage.today'),
        thisWeek: t('homepage.shopPage.thisWeek'),
        thisMonth: t('homepage.shopPage.thisMonth'),
        last3Months: t('homepage.shopPage.last3Months'),
        last6Months: t('homepage.shopPage.last6Months'),
        thisYear: t('homepage.shopPage.thisYear'),
      };
      chips.push({
        key: 'date',
        label: dateLabels[filters.dateAdded] || filters.dateAdded,
        onRemove: () => updateFilter('dateAdded', 'all'),
      });
    }
    filters.tags.forEach((tagId) => {
      const tag = tagsData?.find((t) => t.id === tagId);
      chips.push({
        key: `tag-${tagId}`,
        label: tag?.name ?? String(tagId),
        onRemove: () => toggleTag(tagId),
      });
    });
    filters.attributes.forEach((attrKey) => {
      const ageRangeAttr = ageRangeAttributes?.find((a) => a.key === attrKey);
      ageRangeAttr && chips.push({
        key: `attr-${attrKey}`,
        label: ageRangeAttr?.displayName ?? String(attrKey),
        onRemove: () => toggleAttribute(attrKey),
      });
      const sizeAttr = sizeAttributes?.find((a) => a.key === attrKey);
      sizeAttr && chips.push({
        key: `attr-${attrKey}`,
        label: sizeAttr?.displayName ?? String(attrKey),
        onRemove: () => toggleAttribute(attrKey),
      });
      const colorAttr = colorAttributes?.find((a) => a.key === attrKey);
      colorAttr && chips.push({
        key: `attr-${attrKey}`,
        label: colorAttr?.displayName ?? String(attrKey),
        onRemove: () => toggleAttribute(attrKey),
      });
      const occasionAttr = occasionAttributes?.find((a) => a.key === attrKey);
      occasionAttr && chips.push({
        key: `attr-${attrKey}`,
        label: occasionAttr?.displayName ?? String(attrKey),
        onRemove: () => toggleAttribute(attrKey),
      });
      const genderAttr = genderAttributes?.find((a) => a.key === attrKey);
      genderAttr && chips.push({
        key: `attr-${attrKey}`,
        label: genderAttr?.displayName ?? String(attrKey),
        onRemove: () => toggleAttribute(attrKey),
      });
    });
    return chips;
  }, [filters, categoriesData, brandsData, tagsData, ageRangeAttributes, sizeAttributes, colorAttributes, occasionAttributes, genderAttributes, t, toggleCategory, toggleBrand, toggleTag, toggleAttribute, updateFilter]);

  const toggleSection = (key: string) =>
    setExpandedSections((p) => ({ ...p, [key]: !p[key] }));

  // ── Sort options ────────────────────────────────────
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

  // ── Date filter options ─────────────────────────────
  const dateOptions: { value: DateFilter; labelKey: string }[] = [
    { value: 'all', labelKey: 'allTime' },
    { value: 'today', labelKey: 'today' },
    { value: 'thisWeek', labelKey: 'thisWeek' },
    { value: 'thisMonth', labelKey: 'thisMonth' },
    { value: 'last3Months', labelKey: 'last3Months' },
    { value: 'last6Months', labelKey: 'last6Months' },
    { value: 'thisYear', labelKey: 'thisYear' },
  ];

  // ── Filter Sidebar Content (shared between desktop & sheet) ──
  const filterSidebarContent = (
    <div className="space-y-2.5">
      <Link
        href="/age-guide"
        className="flex items-start gap-3 rounded-xl border border-orange-500/25 bg-orange-500/5 px-4 py-3 transition-colors hover:border-orange-500/40 hover:bg-orange-500/10"
      >
        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-orange-500/15 text-orange-600">
          <Baby className="size-4" aria-hidden />
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-semibold text-ecommerce-text-primary">
            {t('homepage.shopPage.ageGuideCtaTitle')}
          </span>
          <span className="mt-0.5 block text-xs text-ecommerce-text-muted">
            {t('homepage.shopPage.ageGuideCtaDesc')}
          </span>
        </span>
      </Link>

      {/* Category Filter */}
      <div className="border border-ecommerce-border rounded-xl overflow-hidden bg-ecommerce-surface shadow-sm dark:bg-ecommerce-surface/80">
        <button
          type='button'
          onClick={() => toggleSection('categoriesFilter')}
          className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold text-ecommerce-text-primary hover:bg-ecommerce-surface-hover transition-colors"
        >
          {t('homepage.shopPage.categoriesFilter')}
          {expandedSections.categoriesFilter ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        <AnimatePresence>
          {expandedSections.categoriesFilter && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="px-4 pb-3 space-y-1.5 max-h-80 overflow-y-auto custom-scrollbar">
                <label className="flex items-center gap-2.5 cursor-pointer group py-1">
                  <Checkbox
                    checked={filters.categories.length === 0}
                    onCheckedChange={() =>
                      setFilters((p) => ({ ...p, categories: [], page: 1 }))
                    }
                    className="rounded-md data-[state=checked]:bg-ecommerce-red data-[state=checked]:border-ecommerce-red"
                  />
                  <span className="text-sm text-ecommerce-text-secondary group-hover:text-ecommerce-text-primary transition-colors">
                    {t('homepage.shopPage.allCategories')}
                  </span>
                  <span className="ms-auto text-xs text-ecommerce-text-muted">{total}</span>
                </label>
                {categoriesData.map((cat) => (
                  <label key={cat.id} className="flex items-center gap-2.5 cursor-pointer group py-1">
                    <Checkbox
                      checked={filters.categories.includes(cat.key)}
                      onCheckedChange={() => toggleCategory(cat.key)}
                      className="rounded-md data-[state=checked]:bg-ecommerce-red data-[state=checked]:border-ecommerce-red"
                    />
                    <span className="text-sm text-ecommerce-text-secondary group-hover:text-ecommerce-text-primary transition-colors">
                      {cat.name}
                    </span>
                    <span className="ms-auto text-xs text-ecommerce-text-muted">
                      {cat.productsCount || 0}
                    </span>
                  </label>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Price Range */}
      <div className="border border-ecommerce-border rounded-xl overflow-hidden bg-ecommerce-surface shadow-sm dark:bg-ecommerce-surface/80">
        <button
          type='button'
          onClick={() => toggleSection('priceRange')}
          className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold text-ecommerce-text-primary hover:bg-ecommerce-surface-hover transition-colors"
        >
          {t('homepage.shopPage.priceRange')}
          {expandedSections.priceRange ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        <AnimatePresence>
          {expandedSections.priceRange && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="px-4 pb-4 space-y-3">
                <PriceRangeSlider
                  value={sliderValue}
                  onValueChange={setSliderValue}
                  onCommit={handleSliderCommit}
                  min={0}
                  max={maxPriceRange}
                  step={STEP_PRICE}
                  // minStepsBetweenThumbs={500000}
                  showDiscount
                  discountChecked={!!(filters.discount && filters.discount === true)}
                  onDiscountChange={handleDiscountChange}
                  discountLabel={t('homepage.shopPage.withDiscount')}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Age Range Attributes Filter */}
      {ageRangeAttributes?.length > 0 && (
        <div className="border border-ecommerce-border rounded-xl overflow-hidden bg-ecommerce-surface shadow-sm dark:bg-ecommerce-surface/80">
          <button
            type='button'
            onClick={() => toggleSection('ageRangeAttributes')}
            className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold text-ecommerce-text-primary hover:bg-ecommerce-surface-hover transition-colors"
          >
            {t('homepage.shopPage.ageRangeAttributes')}
            {expandedSections.ageRangeAttributes ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
          <AnimatePresence>
            {expandedSections.ageRangeAttributes && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="px-4 pb-3 space-y-1.5 max-h-80 overflow-y-auto custom-scrollbar">
                  {ageRangeAttributes.map((attr) => (
                    <label key={"attr-" + attr.id} className="flex items-center gap-2.5 cursor-pointer group py-1">
                      <Checkbox
                        checked={filters.attributes.includes(attr.key)}
                        onCheckedChange={() => toggleAttribute(attr.key)}
                        className="rounded-md data-[state=checked]:bg-ecommerce-red data-[state=checked]:border-ecommerce-red"
                      />
                      <span className="text-sm text-ecommerce-text-secondary group-hover:text-ecommerce-text-primary transition-colors capitalize">
                        {attr.displayName}
                      </span>
                    </label>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Age Range Attributes Filter */}
      {sizeAttributes?.length > 0 && (
        <div className="border border-ecommerce-border rounded-xl overflow-hidden bg-ecommerce-surface shadow-sm dark:bg-ecommerce-surface/80">
          <button
            type='button'
            onClick={() => toggleSection('sizeAttributes')}
            className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold text-ecommerce-text-primary hover:bg-ecommerce-surface-hover transition-colors"
          >
            {t('homepage.shopPage.sizeAttributes')}
            {expandedSections.sizeAttributes ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
          <AnimatePresence>
            {expandedSections.sizeAttributes && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="px-4 pb-3 space-y-1.5 max-h-80 overflow-y-auto custom-scrollbar">
                  {sizeAttributes.map((attr) => (
                    <label key={"attr-" + attr.id} className="flex items-center gap-2.5 cursor-pointer group py-1">
                      <Checkbox
                        checked={filters.attributes.includes(attr.key)}
                        onCheckedChange={() => toggleAttribute(attr.key)}
                        className="rounded-md data-[state=checked]:bg-ecommerce-red data-[state=checked]:border-ecommerce-red"
                      />
                      <span className="text-sm text-ecommerce-text-secondary group-hover:text-ecommerce-text-primary transition-colors capitalize">
                        {attr.displayName}
                      </span>
                    </label>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Age Range Attributes Filter */}
      {colorAttributes?.length > 0 && (
        <div className="border border-ecommerce-border rounded-xl overflow-hidden bg-ecommerce-surface shadow-sm dark:bg-ecommerce-surface/80">
          <button
            type='button'
            onClick={() => toggleSection('colorAttributes')}
            className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold text-ecommerce-text-primary hover:bg-ecommerce-surface-hover transition-colors"
          >
            {t('homepage.shopPage.colorAttributes')}
            {expandedSections.colorAttributes ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
          <AnimatePresence>
            {expandedSections.colorAttributes && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="px-4 pb-3 space-y-1.5 max-h-80 overflow-y-auto custom-scrollbar">
                  {colorAttributes.map((attr) => (
                    <label key={"attr-" + attr.id} className="flex items-center gap-2.5 cursor-pointer group py-1">
                      <Checkbox
                        checked={filters.attributes.includes(attr.key)}
                        onCheckedChange={() => toggleAttribute(attr.key)}
                        className="rounded-md data-[state=checked]:bg-ecommerce-red data-[state=checked]:border-ecommerce-red"
                      />
                      <span className="text-sm text-ecommerce-text-secondary group-hover:text-ecommerce-text-primary transition-colors capitalize">
                        {attr.displayName}
                      </span>
                    </label>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}


      {/* Age Range Attributes Filter */}
      {occasionAttributes?.length > 0 && (
        <div className="border border-ecommerce-border rounded-xl overflow-hidden bg-ecommerce-surface shadow-sm dark:bg-ecommerce-surface/80">
          <button
            type='button'
            onClick={() => toggleSection('occasionAttributes')}
            className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold text-ecommerce-text-primary hover:bg-ecommerce-surface-hover transition-colors"
          >
            {t('homepage.shopPage.occasionAttributes')}
            {expandedSections.occasionAttributes ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
          <AnimatePresence>
            {expandedSections.occasionAttributes && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="px-4 pb-3 space-y-1.5 max-h-80 overflow-y-auto custom-scrollbar">
                  {occasionAttributes.map((attr) => (
                    <label key={"attr-" + attr.id} className="flex items-center gap-2.5 cursor-pointer group py-1">
                      <Checkbox
                        checked={filters.attributes.includes(attr.key)}
                        onCheckedChange={() => toggleAttribute(attr.key)}
                        className="rounded-md data-[state=checked]:bg-ecommerce-red data-[state=checked]:border-ecommerce-red"
                      />
                      <span className="text-sm text-ecommerce-text-secondary group-hover:text-ecommerce-text-primary transition-colors capitalize">
                        {attr.displayName}
                      </span>
                    </label>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}


      {/* Age Range Attributes Filter */}
      {genderAttributes?.length > 0 && (
        <div className="border border-ecommerce-border rounded-xl overflow-hidden bg-ecommerce-surface shadow-sm dark:bg-ecommerce-surface/80">
          <button
            type='button'
            onClick={() => toggleSection('genderAttributes')}
            className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold text-ecommerce-text-primary hover:bg-ecommerce-surface-hover transition-colors"
          >
            {t('homepage.shopPage.genderAttributes')}
            {expandedSections.genderAttributes ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
          <AnimatePresence>
            {expandedSections.genderAttributes && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="px-4 pb-3 space-y-1.5 max-h-80 overflow-y-auto custom-scrollbar">
                  {genderAttributes.map((attr) => (
                    <label key={"attr-" + attr.id} className="flex items-center gap-2.5 cursor-pointer group py-1">
                      <Checkbox
                        checked={filters.attributes.includes(attr.key)}
                        onCheckedChange={() => toggleAttribute(attr.key)}
                        className="rounded-md data-[state=checked]:bg-ecommerce-red data-[state=checked]:border-ecommerce-red"
                      />
                      <span className="text-sm text-ecommerce-text-secondary group-hover:text-ecommerce-text-primary transition-colors capitalize">
                        {attr.displayName}
                      </span>
                    </label>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Brand Filter */}
      {brandsData && brandsData.length > 0 && (
        <div className="border border-ecommerce-border rounded-xl overflow-hidden bg-ecommerce-surface shadow-sm dark:bg-ecommerce-surface/80">
          <button
            type='button'
            onClick={() => toggleSection('brand')}
            className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold text-ecommerce-text-primary hover:bg-ecommerce-surface-hover transition-colors"
          >
            {t('homepage.shopPage.brandFilter')}
            {expandedSections.brand ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
          <AnimatePresence>
            {expandedSections.brand && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="px-4 pb-3 space-y-1.5 max-h-60 overflow-y-auto custom-scrollbar">
                  {brandsData.map((brand) => (
                    <label key={brand.id} className="flex items-center gap-2.5 cursor-pointer group py-1">
                      <Checkbox
                        checked={filters.brands.includes(brand.id)}
                        onCheckedChange={() => toggleBrand(brand.id)}
                        className="rounded-md data-[state=checked]:bg-ecommerce-red data-[state=checked]:border-ecommerce-red"
                      />
                      <span className="text-sm text-ecommerce-text-secondary group-hover:text-ecommerce-text-primary transition-colors">
                        {brand.name}
                      </span>
                      <span className="ms-auto text-xs text-ecommerce-text-muted">
                        {brand.productsCount || 0}
                      </span>
                    </label>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Tags Filter */}
      {tagsData?.length > 0 && (
        <div className="border border-ecommerce-border rounded-xl overflow-hidden bg-ecommerce-surface shadow-sm dark:bg-ecommerce-surface/80">
          <button
            type='button'
            onClick={() => toggleSection('tags')}
            className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold text-ecommerce-text-primary hover:bg-ecommerce-surface-hover transition-colors"
          >
            {t('homepage.shopPage.tagsFilter')}
            {expandedSections.tags ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
          <AnimatePresence>
            {expandedSections.tags && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="px-4 pb-3 space-y-1.5 max-h-80 overflow-y-auto custom-scrollbar">
                  {tagsData?.map((tag) => (
                    <label key={"tag-" + tag.id} className="flex items-center gap-2.5 cursor-pointer group py-1">
                      <Checkbox
                        checked={filters.tags.includes(tag.id)}
                        onCheckedChange={() => toggleTag(tag.id)}
                        className="rounded-md data-[state=checked]:bg-ecommerce-red data-[state=checked]:border-ecommerce-red"
                      />
                      <span className="text-sm text-ecommerce-text-secondary group-hover:text-ecommerce-text-primary transition-colors capitalize">
                        {tag.name}
                      </span>
                      <span className="ms-auto text-xs text-ecommerce-text-muted">
                        {tag.productsCount || 0}
                      </span>
                    </label>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Stock Filter */}
      <div className="border border-ecommerce-border rounded-xl overflow-hidden bg-ecommerce-surface shadow-sm dark:bg-ecommerce-surface/80">
        <button
          type='button'
          onClick={() => toggleSection('stock')}
          className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold text-ecommerce-text-primary hover:bg-ecommerce-surface-hover transition-colors"
        >
          {t('homepage.shopPage.availabilityFilter')}
          {expandedSections.stock ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        <AnimatePresence>
          {expandedSections.stock && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="px-4 pb-3">
                <RadioGroup
                  value={filters.stock}
                  onValueChange={(v) => updateFilter('stock', v as StockFilter)}
                  className="space-y-2"
                >
                  {[
                    { val: 'all', label: t('homepage.shopPage.all') },
                    { val: 'inStock', label: t('homepage.shopPage.inStockOnly') },
                    { val: 'outOfStock', label: t('homepage.shopPage.outOfStockOnly') },
                  ].map(({ val, label }) => (
                    <div key={val} className="flex items-center gap-2.5 cursor-pointer group">
                      <RadioGroupItem value={val} id={`stock-${val}`} className="border-ecommerce-border data-[state=checked]:border-ecommerce-red data-[state=checked]:bg-ecommerce-red" />
                      <Label
                        htmlFor={`stock-${val}`}
                        className="text-sm text-ecommerce-text-secondary group-hover:text-ecommerce-text-primary cursor-pointer transition-colors"
                      >
                        {label}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Date Filter */}
      <div className="border border-ecommerce-border rounded-xl overflow-hidden bg-ecommerce-surface shadow-sm dark:bg-ecommerce-surface/80">
        <button
          type='button'
          onClick={() => toggleSection('date')}
          className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold text-ecommerce-text-primary hover:bg-ecommerce-surface-hover transition-colors"
        >
          {t('homepage.shopPage.dateFilter')}
          {expandedSections.date ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        <AnimatePresence>
          {expandedSections.date && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="px-4 pb-3 max-h-80 overflow-y-auto custom-scrollbar">
                <RadioGroup
                  value={filters.dateAdded}
                  onValueChange={(v) => updateFilter('dateAdded', v as DateFilter)}
                  className="space-y-2"
                >
                  {dateOptions.map(({ value, labelKey }) => (
                    <div key={value} className="flex items-center gap-2.5 cursor-pointer group">
                      <RadioGroupItem
                        value={value}
                        id={`date-${value}`}
                        className="border-ecommerce-border data-[state=checked]:border-ecommerce-red data-[state=checked]:bg-ecommerce-red"
                      />
                      <Label
                        htmlFor={`date-${value}`}
                        className="text-sm text-ecommerce-text-secondary group-hover:text-ecommerce-text-primary cursor-pointer transition-colors"
                      >
                        {t(`homepage.shopPage.${labelKey}`)}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Reset Button */}
      {activeFilterCount > 0 && (
        <Button
          variant="outline"
          onClick={resetFilters}
          className="w-full rounded-xl border-ecommerce-border text-ecommerce-text-secondary hover:text-ecommerce-red hover:border-ecommerce-red/50 hover:bg-ecommerce-red/5 gap-2 mt-2"
        >
          <RotateCcw size={16} />
          {t('homepage.shopPage.resetFilters')}
        </Button>
      )}
    </div>
  );

  // ── Pagination info ─────────────────────────────────
  const showingStart = total === 0 ? 0 : (filters.page - 1) * filters.perPage + 1;
  const showingEnd = Math.min(filters.page * filters.perPage, total);

  // ── Product grid content (extracted from nested ternary) ──
  const gridClass =
    filters.viewMode === 'grid'
      ? getProductGridClassName()
      : getProductListClassName();

  let productGridContent: React.ReactNode;
  if (showInitialLoading) {
    productGridContent = (
      <div className={gridClass}>
        {Array.from({ length: filters.perPage }).map((_, i) => (
          <div key={"skeleton-" + i} className={`overflow-hidden rounded-2xl border border-ecommerce-border ${filters.viewMode === 'list' ? 'flex' : 'flex flex-col'}`}>
            <Skeleton className={filters.viewMode === 'list' ? 'aspect-square w-[7.25rem] shrink-0 sm:h-40 sm:w-40 sm:aspect-auto lg:w-52' : 'aspect-[4/3] w-full sm:aspect-square'} />
            <div className="flex flex-1 flex-col space-y-3 p-4">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-5 w-4/5" />
              <Skeleton className="h-3 w-2/3" />
              <Skeleton className="h-8 w-full" />
              <div className="mt-auto flex items-center gap-2 border-t border-ecommerce-border pt-3">
                <Skeleton className="h-9 flex-1 rounded-lg" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  } else if (showEmptyResults) {
    productGridContent = (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-20 h-20 rounded-full bg-ecommerce-surface flex items-center justify-center mb-5">
          <PackageSearch size={36} className="text-ecommerce-text-muted" />
        </div>
        <h3 className="text-lg font-bold text-ecommerce-text-primary mb-2">
          {t('homepage.shopPage.noResults')}
        </h3>
        <p className="text-sm text-ecommerce-text-muted max-w-sm mb-3">
          {t('homepage.shopPage.noResultsDesc')}
        </p>
        <div className="text-sm text-ecommerce-text-muted space-y-1 mb-5">
          <p>{t('homepage.shopPage.noResultsSuggestion')}</p>
          <ul className="list-disc list-inside space-y-0.5 text-xs">
            <li>{t('homepage.shopPage.tryBroadening')}</li>
            <li>{t('homepage.shopPage.clearFilters')}</li>
            <li>{t('homepage.shopPage.checkSpelling')}</li>
          </ul>
        </div>
        <Button
          onClick={resetFilters}
          className="rounded-xl bg-ecommerce-red hover:bg-ecommerce-red/90 text-white gap-2"
        >
          <RotateCcw size={16} />
          {t('homepage.shopPage.resetFilters')}
        </Button>
      </div>
    );
  } else {
    productGridContent = (
      <>
        <motion.div
          layout
          className={`${gridClass} transition-opacity duration-200 ${showGridRefreshing ? 'opacity-60 pointer-events-none' : ''}`}
        >
          {products.map(
            (product: ProductDisplayModel, index: number) => (
              <div key={"pdiv-" + product.id} className="h-full">
                {filters.viewMode === 'list' ? (
                  <ProductListCard
                    product={product}
                    index={index}
                  />
                ) : (
                  <ProductCard
                    product={product}
                    index={index}
                  />
                )}
              </div>
            ),
          )}
        </motion.div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-10">
            <Button
              variant="outline"
              size="sm"
              disabled={filters.page <= 1}
              onClick={() =>
                setFilters((p) => ({
                  ...p,
                  page: Math.max(1, p.page - 1),
                }))
              }
              className="h-9 rounded-lg border-ecommerce-border gap-1.5 text-sm disabled:opacity-40"
            >
              <ChevronLeft size={15} />
              {t('homepage.shopPage.previousPage')}
            </Button>

            {/* Page Numbers */}
            <div className="hidden sm:flex items-center gap-1">
              {Array.from(
                { length: Math.min(totalPages, 7) },
                (_, i) => {
                  let pageNum: number;
                  if (totalPages <= 7) {
                    pageNum = i + 1;
                  } else if (filters.page <= 4) {
                    pageNum = i + 1;
                  } else if (filters.page >= totalPages - 3) {
                    pageNum = totalPages - 6 + i;
                  } else {
                    pageNum = filters.page - 3 + i;
                  }
                  return (
                    <Button
                      key={pageNum}
                      variant={
                        filters.page === pageNum
                          ? 'default'
                          : 'outline'
                      }
                      size="sm"
                      onClick={() =>
                        setFilters((p) => ({ ...p, page: pageNum }))
                      }
                      className={
                        filters.page === pageNum
                          ? 'h-9 w-9 p-0 rounded-lg bg-ecommerce-red hover:bg-ecommerce-red/90 text-white'
                          : 'h-9 w-9 p-0 rounded-lg border-ecommerce-border text-sm'
                      }
                    >
                      {pageNum}
                    </Button>
                  );
                },
              )}
            </div>

            {/* Mobile page indicator */}
            <span className="sm:hidden text-xs text-ecommerce-text-muted px-2">
              {filters.page} / {totalPages}
            </span>

            <Button
              variant="outline"
              size="sm"
              disabled={filters.page >= totalPages}
              onClick={() =>
                setFilters((p) => ({
                  ...p,
                  page: Math.min(totalPages, p.page + 1),
                }))
              }
              className="h-9 rounded-lg border-ecommerce-border gap-1.5 text-sm disabled:opacity-40"
            >
              {t('homepage.shopPage.nextPage')}
              <ChevronRight size={15} />
            </Button>
          </div>
        )}
      </>
    );
  }

  // ── Render ──────────────────────────────────────────
  return (
    <>
      <Header />
      <div className="min-h-screen flex flex-col pb-20 lg:pb-0 bg-background">
        <main className="flex-1">
          {/* Page Header */}
          <div className="border-b border-ecommerce-border bg-ecommerce-surface/50">
            <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-5">
              {/* Breadcrumb */}
              <Breadcrumb className="mb-4">
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink href="/" className="text-ecommerce-text-muted hover:text-ecommerce-text-primary text-sm flex items-center gap-1.5">
                      <Home size={16} />
                      {t('homepage.shopPage.breadcrumbHome')}
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage className="text-ecommerce-text-primary font-medium text-sm">
                      {t('homepage.shopPage.breadcrumbShop')}
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>

              {/* Title & Description */}
              <div className="mb-5">
                <h1 className="text-2xl sm:text-3xl font-bold text-ecommerce-text-primary">
                  {t('homepage.shopPage.title')}
                </h1>
                <p className="text-sm text-ecommerce-text-muted mt-1">
                  {t('homepage.shopPage.subtitle')}
                </p>
              </div>

              {/* Search Bar with autocomplete */}
              <div className="relative max-w-xl">
                <Search
                  size={18}
                  className="absolute start-4 top-1/2 -translate-y-1/2 text-ecommerce-text-muted z-10"
                />
                <Input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  onFocus={() => setIsSearchFocused(true)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      clearTimeout(searchDebounceRef.current);
                      applySearchFilter(searchInput);
                      setIsSearchFocused(false);
                    } else if (e.key === 'Escape') {
                      setIsSearchFocused(false);
                    }
                  }}
                  placeholder={t('homepage.shopPage.searchProducts')}
                  maxLength={INPUT_LIMITS.search}
                  className="h-11 ps-11 pe-10 rounded-xl bg-white dark:bg-ecommerce-surface border-ecommerce-border text-sm text-ecommerce-text-primary placeholder:text-ecommerce-text-muted focus-visible:ring-ecommerce-red/30 focus-visible:border-ecommerce-red/50 transition-all"
                  autoComplete="off"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={() => {
                      clearTimeout(searchDebounceRef.current);
                      applySearchFilter('');
                      setIsSearchFocused(false);
                    }}
                    className="absolute end-4 top-1/2 -translate-y-1/2 text-ecommerce-text-muted hover:text-ecommerce-text-primary transition-colors z-10"
                  >
                    <X size={16} />
                  </button>
                )}
                <SearchSuggestions
                  isOpen={isSearchFocused}
                  onClose={() => setIsSearchFocused(false)}
                  query={searchInput}
                  onQueryChange={setSearchInput}
                  onSearchSubmit={(query) => {
                    clearTimeout(searchDebounceRef.current);
                    applySearchFilter(query);
                  }}
                  onProductSelect={(productKey) => {
                    router.push(`/products/${encodeURIComponent(productKey)}`);
                  }}
                />
              </div>
            </div>
          </div>

          {/* Toolbar & Content */}
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-5">
            {/* Toolbar Row */}
            <div className="mb-4 flex flex-col gap-3 sm:mb-5 sm:flex-row sm:items-center sm:justify-between">
              {/* Left: Results count + Mobile filter button */}
              <div className="flex items-center gap-2.5 sm:gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSheetOpen(true)}
                  className="relative h-9 shrink-0 gap-2 rounded-xl border-ecommerce-border lg:hidden"
                >
                  <SlidersHorizontal size={15} />
                  {t('homepage.shopPage.openFilters')}
                  {activeFilterCount > 0 && (
                    <span className="absolute -top-1.5 -end-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-ecommerce-red text-xs font-bold text-white">
                      {activeFilterCount}
                    </span>
                  )}
                </Button>
                <div className="flex min-w-0 items-center gap-2 text-xs text-ecommerce-text-muted sm:text-sm">
                  {showInitialLoading ? (
                    <Skeleton className="inline-block h-4 w-32 sm:w-40" />
                  ) : (
                    <span className="truncate">
                      {t('homepage.shopPage.showingResults', {
                        shown: total === 0 ? 0 : `${showingStart}-${showingEnd}`,
                        total,
                      })}
                    </span>
                  )}
                  {showGridRefreshing && (
                    <span className="inline-flex h-3.5 w-3.5 shrink-0 animate-spin rounded-full border-2 border-ecommerce-border border-t-ecommerce-red" />
                  )}
                </div>
              </div>

              {/* Right: Sort, Per Page, View Mode */}
              <div className="flex w-full items-center gap-2 sm:w-auto sm:gap-3">
                <Select
                  value={filters.sort}
                  onValueChange={(v) => updateFilter('sort', v as SortOption)}
                >
                  <SelectTrigger className="h-9 min-w-0 flex-1 rounded-xl border-ecommerce-border bg-ecommerce-surface text-sm sm:min-w-[150px] sm:flex-none">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    {sortOptions.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value} className="text-sm">
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={String(filters.perPage)}
                  onValueChange={(v) => updateFilter('perPage', Number(v))}
                >
                  <SelectTrigger className="hidden h-9 min-w-[90px] rounded-xl border-ecommerce-border bg-ecommerce-surface text-sm sm:flex">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    {PER_PAGE_OPTIONS.map((n) => (
                      <SelectItem key={n} value={String(n)} className="text-sm">
                        {n}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <div className="flex shrink-0 items-center rounded-xl border border-ecommerce-border bg-ecommerce-surface p-1">
                  <button
                    type="button"
                    onClick={() => updateFilter('viewMode', 'grid')}
                    className={`rounded-lg p-2 transition-all ${
                      filters.viewMode === 'grid'
                        ? 'bg-ecommerce-red text-white shadow-sm'
                        : 'text-ecommerce-text-muted hover:text-ecommerce-text-primary'
                    }`}
                    aria-label={t('homepage.shopPage.gridView')}
                  >
                    <Grid3X3 size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => updateFilter('viewMode', 'list')}
                    className={`rounded-lg p-2 transition-all ${
                      filters.viewMode === 'list'
                        ? 'bg-ecommerce-red text-white shadow-sm'
                        : 'text-ecommerce-text-muted hover:text-ecommerce-text-primary'
                    }`}
                    aria-label={t('homepage.shopPage.listView')}
                  >
                    <LayoutList size={16} />
                  </button>
                </div>
              </div>
            </div>

            {/* Active Filters Bar */}
            <AnimatePresence>
              {activeFilterChips.length > 0 && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="mb-5 overflow-hidden"
                >
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-ecommerce-text-muted shrink-0">
                      {t('homepage.shopPage.activeFilters')}:
                    </span>
                    {activeFilterChips.map((chip) => (
                      <Badge
                        key={chip.key}
                        variant="secondary"
                        className="shrink-0 rounded-lg px-2.5 py-1 text-xs bg-ecommerce-red/10 text-ecommerce-red border-ecommerce-red/20 hover:bg-ecommerce-red/20 cursor-pointer gap-1 transition-colors"
                        onClick={chip.onRemove}
                      >
                        {chip.label}
                        <X size={12} />
                      </Badge>
                    ))}
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="text-xs text-ecommerce-text-muted hover:text-ecommerce-red shrink-0 font-medium transition-colors"
                    >
                      {t('homepage.shopPage.clearAll')}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Main Content Grid: Sidebar + Products */}
            <div className="flex gap-6">
              {/* Desktop Sidebar */}
              <aside className="hidden lg:block w-72 shrink-0 z-10">
                <div className="sticky top-24">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-sm font-bold text-ecommerce-text-primary">
                      {t('homepage.shopPage.filterBy')}
                    </h2>
                    {activeFilterCount > 0 && (
                      <Badge
                        variant="secondary"
                        className="bg-ecommerce-red text-white rounded-full px-2 text-xs"
                      >
                        {t('homepage.shopPage.filtersCount', { count: activeFilterCount })}
                      </Badge>
                    )}
                  </div>
                  <ScrollArea className='rtl-direction' >   {/* className="max-h-[calc(100vh-250px)]"> */}
                    {filterSidebarContent}
                  </ScrollArea>
                </div>
              </aside>

              {/* Product Grid Area */}
              <div className="flex-1 min-w-0">
                {productGridContent}
              </div>
            </div>
          </div>
        </main>

        {/* Mobile Filter Sheet */}
        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetContent
            side="left"
            className="w-[85vw] max-w-sm p-0 bg-background overflow-y-auto"
          >
            <SheetHeader className="px-5 pt-5 pb-3 sticky top-0 bg-background z-10 border-b border-ecommerce-border">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <SheetTitle className="text-base font-bold text-ecommerce-text-primary">
                    {t('homepage.shopPage.filterBy')}
                  </SheetTitle>
                  {activeFilterCount > 0 && (
                    <Badge className="bg-ecommerce-red text-white rounded-full px-2 text-xs">
                      {activeFilterCount}
                    </Badge>
                  )}
                </div>
                {activeFilterCount > 0 && (
                  <button
                    onClick={resetFilters}
                    className="text-xs text-ecommerce-red font-medium hover:underline"
                  >
                    {t('homepage.shopPage.clearAll')}
                  </button>
                )}
              </div>
              <SheetDescription className="sr-only">
                {t('homepage.shopPage.filterBy')}
              </SheetDescription>
            </SheetHeader>
            <div className="px-4 py-4">{filterSidebarContent}</div>
          </SheetContent>
        </Sheet>

      </div>
      <Footer />
    </>
  );
}

export default function ProductsClient() {
  return (
    <ProductsPageContent />
  );
}
