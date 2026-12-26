'use client';

import NextTopLoader from 'nextjs-toploader';

/** Instant top progress bar for client navigations (storefront and dashboard). */
export function NavigationProgress({
  color = 'var(--primary)',
}: {
  color?: string;
}) {
  return (
    <NextTopLoader
      color={color}
      height={3}
      showSpinner={false}
      crawl
      crawlSpeed={200}
      speed={200}
      shadow={`0 0 10px ${color},0 0 5px ${color}`}
      zIndex={9999}
    />
  );
}
