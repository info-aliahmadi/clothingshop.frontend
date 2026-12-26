import type {Metadata} from 'next';
import CONFIG from '@root/config';

const DEFAULT_OG_IMAGE = '/images/clothshop-share.png';

export function siteOrigin(): string {
  return (CONFIG.FRONT_PATH || CONFIG.DOMAIN || 'https://kidytoy.ir').replace(
    /\/$/,
    '',
  );
}

export function absoluteUrl(path = '/'): string {
  if (/^https?:\/\//i.test(path)) return path;
  const origin = siteOrigin();
  if (!path || path === '/') return origin;
  return `${origin}${path.startsWith('/') ? path : `/${path}`}`;
}

/** Strip HTML tags and collapse whitespace for meta descriptions. */
export function stripHtml(value?: string | null): string {
  if (!value) return '';
  return value
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export function truncateText(value: string, max = 160): string {
  if (value.length <= max) return value;
  return `${value.slice(0, max - 1).trimEnd()}…`;
}

export function siteDescription(): string {
  return stripHtml(CONFIG.APP_DESCRIPTION).replace(/^[\s—–-]+/, '').trim();
}

export function defaultOgImage(): string {
  return absoluteUrl(DEFAULT_OG_IMAGE);
}

export const noIndexRobots: Metadata['robots'] = {
  index: false,
  follow: false,
  googleBot: {
    index: false,
    follow: false,
  },
};

export function buildPageMetadata(options: {
  title: string;
  description?: string;
  path?: string;
  keywords?: string | string[];
  image?: string;
  noIndex?: boolean;
}): Metadata {
  const description =
    truncateText(stripHtml(options.description) || siteDescription()) ||
    siteDescription();
  const canonical = options.path ? absoluteUrl(options.path) : undefined;
  const image = options.image
    ? absoluteUrl(options.image)
    : defaultOgImage();

  return {
    title: options.title,
    description,
    keywords: options.keywords,
    ...(options.noIndex ? {robots: noIndexRobots} : {}),
    ...(canonical
      ? {
          alternates: {canonical},
        }
      : {}),
    openGraph: {
      title: options.title,
      description,
      type: 'website',
      locale: 'fa_IR',
      siteName: CONFIG.APP_HEADER,
      url: canonical,
      images: [{url: image}],
    },
    twitter: {
      card: 'summary_large_image',
      title: options.title,
      description,
      images: [image],
    },
  };
}
