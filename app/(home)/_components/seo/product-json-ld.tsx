import CONFIG from '@root/config';
import type ProductDisplayModel from '../../_types/Product/ProductDisplayModel';
import {getProductPricing} from '../../_types/Product/ProductDisplayModel';
import {GetImage, productPath} from '../../_lib/utils';
import {
  absoluteUrl,
  stripHtml,
  truncateText,
} from '../../_lib/seo';
import {JsonLd} from './json-ld';

type ProductJsonLdProps = {
  product: ProductDisplayModel;
  averageRating?: number;
};

export function ProductJsonLd({product, averageRating = 0}: ProductJsonLdProps) {
  const url = absoluteUrl(productPath(product));
  const image = GetImage(product.imagePreview);
  const description = truncateText(
    stripHtml(product.metaDescription || product.shortDescription || product.name),
  );
  const pricing = getProductPricing(product.variants ?? []);
  const price = pricing.minSellPrice || 0;
  const inStock = pricing.totalStock > 0;
  const reviewCount = product.approvedTotalReviews ?? 0;

  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description,
    sku: product.sku || undefined,
    image: [image],
    url,
    brand: {
      '@type': 'Brand',
      name: product.manufacturers?.[0]?.name || CONFIG.APP_HEADER,
    },
    offers: {
      '@type': 'Offer',
      url,
      priceCurrency: 'IRR',
      price: String(price),
      availability: inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
    },
  };

  if (reviewCount > 0 && averageRating > 0) {
    data.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: Number(averageRating.toFixed(2)),
      reviewCount,
      bestRating: 5,
      worstRating: 1,
    };
  }

  const breadcrumbs: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'خانه',
        item: absoluteUrl('/'),
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'محصولات',
        item: absoluteUrl('/products'),
      },
      ...(product.categories?.[0]
        ? [
            {
              '@type': 'ListItem',
              position: 3,
              name: product.categories[0].name,
              item: absoluteUrl(
                `/products?categories=${product.categories[0].key}`,
              ),
            },
          ]
        : []),
      {
        '@type': 'ListItem',
        position: product.categories?.[0] ? 4 : 3,
        name: product.name,
        item: url,
      },
    ],
  };

  return <JsonLd data={[data, breadcrumbs]} />;
}
