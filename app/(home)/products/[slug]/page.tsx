import { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import ProductDisplayModel from '../../_types/Product/ProductDisplayModel';
import { GetImage, productPath, resolveProductImageUrls } from '../../_lib/utils';
import {
  buildPageMetadata,
  stripHtml,
  truncateText,
} from '../../_lib/seo';
import { ProductJsonLd } from '../../_components/seo/product-json-ld';
import ProductReviews from '@root/app/(home)/_components/ecommerce/ProductReviews';
import { Header } from '../../_components/ecommerce/header';
import { Footer } from '../../_components/ecommerce/footer';
import { CartDrawer } from '../../_components/ecommerce/cart-drawer';
import { QuickViewModal } from '../../_components/ecommerce/quick-view-modal';
import { BackToTop } from '../../_components/ecommerce/back-to-top';
import { CompareBar } from '../../_components/ecommerce/compare-bar';
import { CompareDrawer } from '../../_components/ecommerce/compare-drawer';
import { FlyToCart } from '../../_components/ecommerce/fly-to-cart';
import { MobileBottomNav } from '../../_components/ecommerce/mobile-bottom-nav';
import { Badge } from '../../_components/ui/badge';
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '../../_components/ui/breadcrumb';
import {
  Truck,
  RotateCcw,
  Shield,
  Headphones,
  Award,
  Calendar,
  FileText,
  MessageSquareText,
  Package,
} from 'lucide-react';
import DeliveryDateType from '@root/app/types/enums/DeliveryDateType';
import HomePageService from '../../_services/HomePageService';
import { StarRating } from '../../_components/ui/star-rating';
import ProductPurchaseSection from './_components/ProductPurchaseSection';
import ProductSectionNav from './_components/ProductSectionNav';
import ReviewSummary from './_components/ReviewSummary';
import ImageGallery from './_components/ImageGallery';
import RelatedProductsCarousel from './_components/RelatedProductsCarousel';
import ProductReviewDisplayModel from '../../_types/Product/ProductReviewDisplayModel';

function isNumericId(value: string): boolean {
  return /^\d+$/.test(value);
}

// ── Server-side data fetch ─────────────────────────────
async function getProductBySlug(
  slug: string,
): Promise<ProductDisplayModel | null> {
  try {
    const service = new HomePageService();
    const result = await service.getProductBySlug(slug);
    if (result.succeeded && result.data) return result.data;
    return null;
  } catch {
    return null;
  }
}

async function getProductById(id: number): Promise<ProductDisplayModel | null> {
  try {
    const service = new HomePageService();
    const result = await service.getProductById(id);
    if (result.succeeded && result.data) return result.data;
    return null;
  } catch {
    return null;
  }
}

/** Resolve by slug; if param is numeric, permanently redirect old /products/{id} URLs. */
async function resolveProduct(
  param: string,
): Promise<ProductDisplayModel | null> {
  const decoded = decodeURIComponent(param);
  const bySlug = await getProductBySlug(decoded);
  if (bySlug) {
    if (bySlug.slug && bySlug.slug !== decoded) {
      permanentRedirect(productPath(bySlug));
    }
    return bySlug;
  }

  if (isNumericId(decoded)) {
    const byId = await getProductById(Number(decoded));
    if (byId?.slug) {
      permanentRedirect(productPath(byId));
    }
    return byId;
  }

  return null;
}

async function getReviews(productId: number): Promise<ProductReviewDisplayModel[]> {
  try {
    const service = new HomePageService();
    const result = await service.getProductReviews(productId);
    if (result.succeeded && result.data) return result.data;
    return [];
  } catch {
    return [];
  }
}

async function getRelatedProducts(
  productId: number,
): Promise<ProductDisplayModel[]> {
  try {
    const service = new HomePageService();
    const result = await service.getRelatedProducts(productId, 12);
    if (result.succeeded && result.data) return result.data;
    return [];
  } catch {
    return [];
  }
}

// ── Dynamic metadata ──────────────────────────────────
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await resolveProduct(slug);

  if (!product) {
    return { title: 'محصول یافت نشد' };
  }

  const imageUrl = GetImage(product.imagePreview, true);
  const path = productPath(product);
  const title = product.metaTitle || product.name;
  const description = truncateText(
    stripHtml(
      product.metaDescription || product.shortDescription || product.name,
    ),
  );

  return buildPageMetadata({
    title,
    description,
    path,
    keywords: product.metaKeywords || undefined,
    image: imageUrl,
  });
}

// ── Page component (Server Component) ─────────────────
export default async function ProductDetailPage({
  params,
}: Readonly<{
  params: Promise<{ slug: string }>;
}>) {
  const { slug } = await params;
  const product = await resolveProduct(slug);
  if (!product) {
    notFound();
  }

  const productId = product.id;
  const [reviews, relatedProducts] = await Promise.all([
    getReviews(productId),
    getRelatedProducts(productId),
  ]);
  const reviewCount = product.approvedTotalReviews;
  const ratingSum = product.approvedRatingSum;
  const averageRating = reviewCount > 0 ? ratingSum / reviewCount : 0;

  const t = await getTranslations('');
  const now = new Date();

  // Check if product is currently "new" based on date range
  const isMarkAsNew = product.markAsNew && (() => {
    if (product.markAsNewStartDateTimeUtc && new Date(product.markAsNewStartDateTimeUtc) > now) return false;
    if (product.markAsNewEndDateTimeUtc && new Date(product.markAsNewEndDateTimeUtc) < now) return false;
    return true;
  })();

  const imageList = resolveProductImageUrls(
    product.imagePaths,
    product.imagePreview,
  );

  // Delivery date label
  const deliveryDateLabels: Record<number, string> = {
    [DeliveryDateType.OneDay]: t('homepage.productDetail.deliveryOneDay'),
    [DeliveryDateType.ThreeDays]: t('homepage.productDetail.deliveryThreeDays'),
    [DeliveryDateType.OneWeek]: t('homepage.productDetail.deliveryOneWeek'),
    [DeliveryDateType.OneMonth]: t('homepage.productDetail.deliveryOneMonth'),
  };

  // Shipping cards data
  const shippingCards = [
    { icon: Calendar, title: t('homepage.productDetail.estimatedDelivery'), desc: product.deliveryDateName || deliveryDateLabels[product.deliveryDateType] || t('homepage.productDetail.deliveryEstimate'), color: 'text-ecommerce-blue' },
    ...(product.isFreeShipping ? [{ icon: Truck, title: t('homepage.productDetail.freeShipping'), desc: t('homepage.productDetail.freeShippingDesc'), color: 'text-ecommerce-emerald' }] : []),
    // { icon: Zap, title: t('homepage.productDetail.expressShipping'), desc: t('homepage.productDetail.expressShippingDesc'), color: 'text-ecommerce-amber' },
    { icon: RotateCcw, title: product.notReturnable ? t('homepage.productDetail.notReturnablePolicy') : t('homepage.productDetail.returnPolicy'), desc: product.notReturnable ? t('homepage.productDetail.notReturnableDesc') : t('homepage.productDetail.returnPolicyDesc'), color: product.notReturnable ? 'text-ecommerce-red' : 'text-ecommerce-purple' },
    // { icon: Shield, title: t('homepage.productDetail.secureCheckout'), desc: t('homepage.productDetail.secureCheckoutDesc'), color: 'text-ecommerce-teal' },
    { icon: Award, title: t('homepage.productDetail.warranty'), desc: t('homepage.productDetail.warrantyDesc'), color: 'text-ecommerce-rose' },
    { icon: Headphones, title: t('homepage.productDetail.customerSupport'), desc: t('homepage.productDetail.customerSupportDesc'), color: 'text-ecommerce-blue' },
  ];

  return (
    <>
      <ProductJsonLd product={product} averageRating={averageRating} />
      <Header />
      <div className="min-h-screen bg-white dark:bg-ecommerce-surface flex flex-col">
        <main className="flex-1 w-full">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
            {/* Breadcrumb - Server rendered */}
            <Breadcrumb className="mb-4 sm:mb-6">
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="/" className="text-ecommerce-text-muted hover:text-ecommerce-text-primary text-sm">
                    {t('homepage.shopPage.breadcrumbHome')}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink href="/products" className="text-ecommerce-text-muted hover:text-ecommerce-text-primary text-sm">
                    {t('homepage.shopPage.breadcrumbShop')}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  {product.categories?.map((category, index) => (
                    <span key={"bread-" + category.key} className="inline-flex items-center">
                      <BreadcrumbLink href={"/products?categories=" + category.key} className="text-ecommerce-text-muted hover:text-ecommerce-text-primary text-sm">
                        {category.name}
                      </BreadcrumbLink>
                      {index !== (product.categories.length - 1) && " | "}
                    </span>
                  ))}
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage className="text-sm text-ecommerce-text-primary font-medium truncate max-w-[200px]">
                    {product.name}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>

            {/* Main 2-column layout */}
            <div className="grid grid-cols-1 lg:grid-cols-6 gap-6 lg:gap-10">
              {/* Left Column - Image Gallery (client for zoom/navigation) */}
              <div className="lg:col-span-3">
                <ImageGallery images={imageList} productName={product.name} />
              </div>

              {/* Right Column - Product Info (server rendered) */}
              <div className="lg:col-span-3">
                <div className="lg:sticky lg:top-24 space-y-4">
                  {/* Product Name - Server rendered */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="text-2xl sm:text-3xl font-bold text-ecommerce-text-primary leading-tight">
                      {product.name}
                    </h1>
                    {isMarkAsNew && (
                      <Badge className="bg-ecommerce-emerald text-white text-xs font-semibold px-2.5 py-0.5 rounded-full">
                        {t('homepage.common.newBadge')}
                      </Badge>
                    )}
                  </div>

                  {/* Rating - Server rendered */}
                  <ReviewSummary
                    rating={averageRating}
                    reviewCount={reviewCount} />

                  {/* Interactive purchase section (price, stock, variants, quantity, actions) */}
                  <ProductPurchaseSection product={product} />
                </div>
              </div>
            </div>

            {/* Tab nav scrolls to stacked sections: description → shipping → reviews */}
            <div className="mt-10 sm:mt-14">
              <ProductSectionNav
                tabs={[
                  {
                    id: 'product-description',
                    label: t('homepage.productDetail.description'),
                  },
                  {
                    id: 'product-shipping',
                    label: t('homepage.productDetail.shippingInfo'),
                  },
                  {
                    id: 'product-reviews',
                    label: `${t('homepage.productDetail.reviewsTab')} (${product.approvedTotalReviews})`,
                  },
                ]}
              />

              <div className="space-y-8 sm:space-y-10">
                <section
                  id="product-description"
                  className="scroll-mt-20 bg-ecommerce-surface/50 dark:bg-ecommerce-surface rounded-2xl border border-ecommerce-border p-5 sm:p-6"
                >
                  <div className="mb-5 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold text-ecommerce-text-primary">
                        {t('homepage.productDetail.productDescription')}
                      </h2>
                      <p className="text-xs text-ecommerce-text-muted">
                        {t('homepage.productDetail.description')}
                      </p>
                    </div>
                  </div>

                  {product.fullDescription && (
                    <div
                      className="prose prose-sm max-w-none text-ecommerce-text-secondary leading-relaxed whitespace-pre-line cms-page-body"
                      dangerouslySetInnerHTML={{ __html: product.fullDescription }}
                    />
                  )}
                  {product.shortDescription && (
                    <div className="mt-6 pt-6 border-t border-ecommerce-border">
                      <h3 className="text-sm font-semibold text-ecommerce-text-primary mb-3">
                        {t('homepage.productDetail.highlights')}
                      </h3>
                      <div
                        className="text-sm text-ecommerce-text-muted cms-page-body"
                        dangerouslySetInnerHTML={{ __html: product.shortDescription }}
                      />
                    </div>
                  )}
                  {product.adminComment && (
                    <div className="mt-6 pt-6 border-t border-ecommerce-border">
                      <h3 className="text-sm font-semibold text-ecommerce-text-primary mb-3">
                        {t('homepage.productDetail.adminComment')}
                      </h3>
                      <p className="text-sm text-ecommerce-text-muted leading-relaxed">
                        {product.adminComment}
                      </p>
                    </div>
                  )}
                </section>

                <section
                  id="product-shipping"
                  className="scroll-mt-20 space-y-5"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-300">
                      <Package className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold text-ecommerce-text-primary">
                        {t('homepage.productDetail.shippingInfo')}
                      </h2>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {shippingCards.map((card) => (
                      <div
                        key={card.title}
                        className="bg-ecommerce-surface/50 dark:bg-ecommerce-surface rounded-2xl border border-ecommerce-border p-5 hover:shadow-md transition-shadow"
                      >
                        <div className={`w-10 h-10 rounded-xl bg-ecommerce-border/30 flex items-center justify-center mb-3 ${card.color}`}>
                          <card.icon size={20} />
                        </div>
                        <h3 className="text-sm font-semibold text-ecommerce-text-primary mb-1">
                          {card.title}
                        </h3>
                        <p className="text-xs text-ecommerce-text-muted leading-relaxed">
                          {card.desc}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>

                <section
                  id="product-reviews"
                  className="scroll-mt-20 space-y-5"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-300">
                      <MessageSquareText className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold text-ecommerce-text-primary">
                        {t('homepage.productDetail.reviewsTab')} ({product.approvedTotalReviews})
                      </h2>
                      <p className="text-xs text-ecommerce-text-muted">
                        {t('homepage.productDetail.viewAllReviews', { count: reviewCount })}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-ecommerce-surface/50 dark:bg-ecommerce-surface rounded-2xl border border-ecommerce-border p-6 flex flex-col items-center justify-center text-center">
                      <div className="text-5xl font-bold text-ecommerce-text-primary">
                        {averageRating.toFixed(1)}
                      </div>
                      <div className="flex items-center gap-0.5 mt-2 mb-1">
                        <StarRating rating={averageRating} size={18} />
                      </div>
                      <p className="text-sm text-ecommerce-text-muted">
                        {t('homepage.productDetail.viewAllReviews', { count: reviewCount })}
                      </p>
                    </div>

                    <div className="md:col-span-2">
                      <ProductReviews
                        product={product}
                        reviews={reviews}
                        ratingSum={ratingSum}
                        reviewCount={reviewCount}
                        variant="full"
                      />
                    </div>
                  </div>
                </section>
              </div>
            </div>

            <RelatedProductsCarousel products={relatedProducts} />
          </div>
        </main>

        <CartDrawer />
        <QuickViewModal />
        <BackToTop />
        <CompareBar />
        <CompareDrawer />
        <FlyToCart />
        <MobileBottomNav />
      </div>
      <Footer />
    </>
  );
}
