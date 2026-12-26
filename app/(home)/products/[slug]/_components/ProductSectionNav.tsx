'use client';

import {useCallback, useEffect, useState, type RefObject} from 'react';
import {cn} from '@root/app/(home)/_lib/utils';

type SectionTab = {
  id: string;
  label: string;
};

interface ProductSectionNavProps {
  tabs: SectionTab[];
  /** Scroll container for modal panels; defaults to the viewport. */
  scrollRootRef?: RefObject<HTMLElement | null>;
  className?: string;
  sticky?: boolean;
  stickyClassName?: string;
}

export default function ProductSectionNav({
  tabs,
  scrollRootRef,
  className,
  sticky,
  stickyClassName,
}: Readonly<ProductSectionNavProps>) {
  const [activeId, setActiveId] = useState(tabs[0]?.id ?? '');

  useEffect(() => {
    const root = scrollRootRef?.current ?? null;
    const sections = tabs
      .map((tab) => document.getElementById(tab.id))
      .filter((el): el is HTMLElement => !!el);

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        root,
        rootMargin: '-15% 0px -55% 0px',
        threshold: [0.1, 0.25, 0.5],
      },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [tabs, scrollRootRef]);

  const scrollToSection = useCallback(
    (id: string) => {
      const el = document.getElementById(id);
      if (!el) return;
      setActiveId(id);

      const root = scrollRootRef?.current;
      if (root) {
        const rootRect = root.getBoundingClientRect();
        const elRect = el.getBoundingClientRect();
        const top = elRect.top - rootRect.top + root.scrollTop - 12;
        root.scrollTo({top, behavior: 'smooth'});
        return;
      }

      el.scrollIntoView({behavior: 'smooth', block: 'start'});
    },
    [scrollRootRef],
  );

  const isSticky = sticky ?? false;

  return (
    <div
      className={cn(
        isSticky
          ? cn(
              'sticky z-20 border-b border-ecommerce-border/70 bg-white/90 backdrop-blur-md dark:bg-ecommerce-surface/90',
              stickyClassName ??
                'top-16 -mx-4 mb-6 px-4 py-3 sm:mx-0 sm:rounded-xl sm:border sm:px-3',
            )
          : '-mx-4 mb-6 border-b border-ecommerce-border/70 bg-white px-4 py-3 dark:bg-ecommerce-surface sm:mx-0 sm:rounded-xl sm:border sm:px-3',
        className,
      )}
    >
      <div
        role="tablist"
        aria-label="Product sections"
        className="flex w-full gap-1 overflow-x-auto rounded-xl bg-ecommerce-border/30 p-1 sm:w-auto"
      >
        {tabs.map((tab) => {
          const isActive = activeId === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => scrollToSection(tab.id)}
              className={cn(
                'flex-1 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-all sm:flex-none sm:px-5 sm:py-2.5',
                isActive
                  ? 'bg-white text-ecommerce-text-primary shadow-sm dark:bg-ecommerce-surface'
                  : 'text-ecommerce-text-muted hover:text-ecommerce-text-primary',
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
