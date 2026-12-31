import type {MetadataRoute} from 'next';
import CONFIG from '@root/config';

export default function robots(): MetadataRoute.Robots {
  const base = (CONFIG.FRONT_PATH).replace(/\/$/, '');

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/dashboard/',
          '/api/',
          '/internal/',
          '/checkout',
          '/profile',
          '/wallet',
          '/login',
          '/register',
          '/forgot-password',
          '/reset-password',
          '/payment/',
          '/locales/',
          '/css/',
        ],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}

export const dynamic = 'force-dynamic';
