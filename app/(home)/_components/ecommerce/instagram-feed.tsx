'use client';

import {useQuery} from '@tanstack/react-query';
import {Instagram, ExternalLink} from 'lucide-react';
import {motion} from 'framer-motion';
import {useTranslations} from 'next-intl';
import HomePageService from '../../_services/HomePageService';
import CONFIG from '@root/config';

function mediaSrc(item: {
  thumbnailUrl?: string | null;
  mediaUrl?: string | null;
}) {
  return item.thumbnailUrl || item.mediaUrl || CONFIG.UNKNOWN_IMAGE_BASEPATH;
}

export function InstagramFeedSection() {
  const t = useTranslations();
  const {data: feed, isLoading} = useQuery({
    queryKey: ['instagramPublicFeed', 4],
    queryFn: async () => {
      const result = await new HomePageService().getInstagramPublicFeed(4);
      if (!result.succeeded || !result.data) {
        return {username: null, items: []};
      }
      return {
        username: result.data.username ?? null,
        items: (result.data.items ?? []).filter(
          (item) => !!(item.thumbnailUrl || item.mediaUrl),
        ),
      };
    },
    staleTime: 5 * 60 * 1000,
  });

  const items = feed?.items ?? [];
  if (isLoading || items.length === 0) {
    return null;
  }

  const profileHref =
    feed?.username
      ? `https://www.instagram.com/${feed.username}/`
      : CONFIG.INSTAGRAM_LINK || undefined;

  return (
    <section
      id="instagram"
      className="py-12 sm:py-16 relative overflow-hidden border-t border-ecommerce-border/60 dark:border-white/5"
      aria-labelledby="instagram-feed-heading">
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-ecommerce-red/40 to-transparent pointer-events-none" />
      <div className="absolute -top-24 right-0 w-72 h-72 bg-[#E1306C]/[0.04] rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 left-0 w-72 h-72 bg-[#F77737]/[0.04] rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="text-center mb-8 sm:mb-10">
          <motion.div
            initial={{opacity: 0, y: 10}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true}}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E1306C]/10 text-[#E1306C] text-xs font-semibold uppercase tracking-widest mb-3">
            <Instagram size={12} />
            {t('homepage.instagramFeed.badge')}
          </motion.div>
          <h2
            id="instagram-feed-heading"
            className="text-2xl sm:text-3xl font-extrabold text-ecommerce-text-primary tracking-tight">
            {t('homepage.instagramFeed.title')}
          </h2>
          <p className="text-sm text-ecommerce-text-muted mt-3 max-w-md mx-auto">
            {t('homepage.instagramFeed.subtitle')}
          </p>
          {profileHref && (
            <a
              href={profileHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 mt-4 text-sm font-semibold text-ecommerce-text-primary hover:text-[#E1306C] transition-colors">
              {feed?.username
                ? `@${feed.username}`
                : t('homepage.instagramFeed.followUs')}
              <ExternalLink size={14} />
            </a>
          )}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {items.slice(0, 4).map((item, index) => (
            <motion.a
              key={item.id || index}
              href={item.permalink || profileHref || '#'}
              target="_blank"
              rel="noopener noreferrer"
              initial={{opacity: 0, y: 16}}
              whileInView={{opacity: 1, y: 0}}
              viewport={{once: true}}
              transition={{duration: 0.35, delay: index * 0.06}}
              className="group relative block aspect-square overflow-hidden rounded-2xl bg-ecommerce-surface-hover dark:bg-[#252836] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E1306C]/60">
              <img
                src={mediaSrc(item)}
                alt={item.caption?.slice(0, 80) || t('homepage.instagramFeed.postAlt')}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-colors duration-300" />
              <div className="absolute inset-x-0 bottom-0 p-3 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                <p className="text-white text-xs line-clamp-2 drop-shadow">
                  {item.caption?.trim() || t('homepage.instagramFeed.viewPost')}
                </p>
              </div>
              <span className="absolute top-2.5 right-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                <Instagram size={14} />
              </span>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}
