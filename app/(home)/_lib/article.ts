import ArticleModel from '@root/app/dashboard/(cms)/_types/Article/ArticleMode';
import CONFIG from '@root/config';
import {stripHtml, truncateText} from './seo';

export interface ArticleTocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

/**
 * Convert an article subject into a clean Unicode URL slug (supports Persian, Arabic, and Latin).
 */
export function slugifyArticleSubject(subject?: string | null): string {
  if (!subject) return 'article';
  const cleaned = subject
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]+/gu, ' ')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned.slice(0, 90).replace(/-+$/g, '') || 'article';
}

/**
 * Canonical storefront path for an article: `/blog/{id}/{slug}`.
 */
export function articlePath(article: {
  id: number;
  subject?: string | null;
}): string {
  const slug = slugifyArticleSubject(article.subject);
  return `/blog/${article.id}/${encodeURIComponent(slug)}`;
}

/**
 * Resolve article cover image URL from uploaded FileUploadModel or direct previewImageUrl.
 * Returns null when no image is attached so UI can render an editorial cover treatment.
 */
export function resolveArticleImageUrl(
  article?: Pick<ArticleModel, 'previewImage' | 'previewImageUrl'> | null,
  thumbnail = false,
): string | null {
  if (!article) return null;

  const apiBase = (CONFIG.API_BASEPATH ?? '').replace(/\/$/, '');
  const upload = article.previewImage;

  if (upload && (upload.fileName || upload.thumbnail)) {
    const preferred = thumbnail
      ? upload.thumbnailFullPath || upload.fullPath
      : upload.fullPath || upload.thumbnailFullPath;
    if (preferred && preferred !== '//' && preferred !== '/') {
      if (/^https?:\/\//i.test(preferred)) return preferred;
      return `${apiBase}/${preferred.replace(/^\//, '')}`;
    }
    if (upload.directory && (upload.fileName || upload.thumbnail)) {
      const file = thumbnail
        ? upload.thumbnail || upload.fileName
        : upload.fileName || upload.thumbnail;
      return `${apiBase}/${upload.directory.replace(/^\/|\/$/g, '')}/${file}`;
    }
  }

  const rawUrl = article.previewImageUrl?.trim();
  if (rawUrl) {
    if (/^https?:\/\//i.test(rawUrl) || rawUrl.startsWith('data:')) {
      return rawUrl;
    }
    return `${apiBase}/${rawUrl.replace(/^\//, '')}`;
  }

  return null;
}

/**
 * Resolve writer/editor avatar URL if available.
 */
export function resolveAuthorAvatarUrl(avatar?: string | null): string | null {
  const trimmed = avatar?.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('data:')) {
    return trimmed;
  }
  const base = (CONFIG.AVATAR_BASEPATH ?? '').replace(/\/$/, '');
  return `${base}/${trimmed.replace(/^\//, '')}`;
}

/**
 * Estimate reading time in minutes (minimum 1 min).
 */
export function estimateReadingMinutes(html?: string | null): number {
  const plain = stripHtml(html);
  if (!plain) return 1;
  const words = plain.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 190));
}

/**
 * Clean plain-text excerpt from rich HTML article body.
 */
export function extractArticleExcerpt(
  html?: string | null,
  maxChars = 165,
): string {
  const plain = stripHtml(html);
  if (!plain) return '';
  return truncateText(plain, maxChars);
}

/**
 * Hydration-safe localized article date formatter (identical output on SSR and CSR).
 */
export function formatArticleDate(
  dateInput?: Date | string | null,
  locale = 'fa',
): string {
  if (!dateInput) return '';
  const parsed = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return '';

  const normalizedLocale = locale.toLowerCase();
  const intlLocale = normalizedLocale.startsWith('fa')
    ? 'fa-IR-u-ca-persian'
    : normalizedLocale.startsWith('ar')
      ? 'ar-SA'
      : 'en-US';

  try {
    return new Intl.DateTimeFormat(intlLocale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'Asia/Tehran',
    }).format(parsed);
  } catch {
    return parsed.toISOString().slice(0, 10);
  }
}

/**
 * Extract h2/h3 headings for a Table of Contents and ensure each heading in HTML
 * carries a deterministic `id` attribute for smooth anchor navigation.
 */
export function prepareArticleHtmlAndToc(html?: string | null): {
  html: string;
  toc: ArticleTocItem[];
} {
  if (!html) return {html: '', toc: []};

  const toc: ArticleTocItem[] = [];
  const usedIds = new Set<string>();
  let index = 0;

  const processedHtml = html.replace(
    /<h([23])(\s[^>]*)?>([\s\S]*?)<\/h\1>/gi,
    (fullMatch, levelStr: string, attrs = '', innerHtml: string) => {
      const text = stripHtml(innerHtml);
      if (!text) return fullMatch;

      index += 1;
      const level = (Number(levelStr) === 3 ? 3 : 2) as 2 | 3;

      const existingIdMatch = /\bid\s*=\s*["']([^"']+)["']/i.exec(attrs);
      let id = existingIdMatch?.[1]?.trim() ?? '';

      if (!id) {
        const base = `section-${index}-${slugifyArticleSubject(text).slice(0, 40)}`;
        id = base;
        let suffix = 2;
        while (usedIds.has(id)) {
          id = `${base}-${suffix}`;
          suffix += 1;
        }
      }

      usedIds.add(id);
      toc.push({id, text, level});

      if (existingIdMatch) {
        return fullMatch;
      }
      return `<h${levelStr}${attrs} id="${id}">${innerHtml}</h${levelStr}>`;
    },
  );

  return {html: processedHtml, toc};
}
