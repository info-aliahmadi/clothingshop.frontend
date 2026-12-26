import type {MetadataRoute} from 'next';
import CONFIG from '@root/config';
import {articlePath} from './(home)/_lib/article';

type ApiResult<T> = {
  status?: number;
  data?: T;
  succeeded?: boolean;
};

type ProductSitemapItem = {
  id: number;
  slug: string;
  updatedOnUtc?: string | null;
};

type PageSitemapItem = {
  id: number;
  pageTitle: string;
  editDate?: string | null;
  registerDate?: string;
};

type ArticleSitemapItem = {
  id: number;
  subject: string;
  publishDate?: string;
  editDate?: string | null;
  registerDate?: string;
};

function siteBase(): string {
  return (CONFIG.FRONT_PATH || 'https://kidytoy.ir').replace(/\/$/, '');
}

function apiBase(): string {
  return (
    CONFIG.API_BASEPATH_INTERNAL ||
    CONFIG.API_BASEPATH ||
    'https://api.kidytoy.ir'
  ).replace(/\/$/, '');
}

async function fetchSitemapList<T>(path: string): Promise<T[]> {
  try {
    const response = await fetch(`${apiBase()}${path}`, {
      next: {revalidate: 3600},
      headers: {
        Accept: 'application/json',
        'Accept-Language': 'fa',
      },
    });
    if (!response.ok) return [];
    const json = (await response.json()) as ApiResult<T[]>;
    if (Array.isArray(json?.data)) return json.data;
    return [];
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteBase();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {url: base, lastModified: now, changeFrequency: 'daily', priority: 1},
    {
      url: `${base}/products`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${base}/contact`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${base}/age-guide`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${base}/gift-cards`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.6,
    },
    {
      url: `${base}/blog`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.8,
    },
  ];

  const [products, pages, articles] = await Promise.all([
    fetchSitemapList<ProductSitemapItem>('/Product/GetProductsForSitemap'),
    fetchSitemapList<PageSitemapItem>('/Cms/GetPagesForSitemap'),
    fetchSitemapList<ArticleSitemapItem>('/Cms/GetArticlesForSitemap'),
  ]);

  const productEntries: MetadataRoute.Sitemap = products
    .filter((p) => p.slug)
    .map((p) => ({
      url: `${base}/products/${encodeURIComponent(p.slug)}`,
      lastModified: p.updatedOnUtc ? new Date(p.updatedOnUtc) : now,
      changeFrequency: 'weekly',
      priority: 0.8,
    }));

  const articleEntries: MetadataRoute.Sitemap = articles
    .filter((a) => a.id > 0)
    .map((a) => ({
      url: `${base}${articlePath({id: a.id, subject: a.subject})}`,
      lastModified: a.editDate
        ? new Date(a.editDate)
        : a.publishDate
          ? new Date(a.publishDate)
          : a.registerDate
            ? new Date(a.registerDate)
            : now,
      changeFrequency: 'weekly',
      priority: 0.7,
    }));

  const pageEntries: MetadataRoute.Sitemap = pages
    .filter((p) => p.pageTitle)
    .map((p) => ({
      url: `${base}/page/${encodeURIComponent(p.pageTitle)}`,
      lastModified: p.editDate
        ? new Date(p.editDate)
        : p.registerDate
          ? new Date(p.registerDate)
          : now,
      changeFrequency: 'monthly',
      priority: 0.5,
    }));

  return [...staticRoutes, ...productEntries, ...articleEntries, ...pageEntries];
}
