'use client';

import { GitCompareArrows } from 'lucide-react';
import { useCompareStore } from '../../_lib/store';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { GetImage } from '../../_lib/utils';

export function CompareBar() {
  const { items, setCompareOpen } = useCompareStore();
  const t = useTranslations();

  if (items.length === 0) return null;

  return (
    <AnimatePresence>
      {/*
        Outer shell centers with flex (works in LTR/RTL).
        Motion transform must not share the same node as -translate-x-1/2,
        or Framer overwrites the centering transform.
      */}
      <div className="fixed inset-x-0 z-40 flex justify-center px-3 pointer-events-none bottom-[calc(4.5rem+0.75rem+env(safe-area-inset-bottom,0px))] lg:bottom-4">
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="pointer-events-auto w-full max-w-md lg:w-auto"
        >
          <div className="flex items-center gap-2 sm:gap-2.5 px-3 sm:px-4 py-2 sm:py-2.5 rounded-2xl bg-white dark:bg-ecommerce-surface border border-ecommerce-border shadow-xl shadow-black/10 dark:shadow-black/30">
            <div className="flex items-center -space-x-2 shrink-0 min-w-0">
              <AnimatePresence mode="popLayout">
                {items.map((item) => (
                  <motion.div
                    key={item.variant.id}
                    layout
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                    className="relative"
                  >
                    <img
                      src={GetImage(item.image)}
                      alt={item.name}
                      className="w-8 h-8 rounded-full object-cover border-2 border-white dark:border-ecommerce-surface shadow-sm"
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            <span className="text-[11px] font-bold text-ecommerce-text-secondary bg-ecommerce-surface-hover dark:bg-[#252836] px-2 sm:px-2.5 py-1 rounded-lg min-w-0 truncate">
              {items.length}{' '}
              {items.length === 1
                ? t('homepage.common.product')
                : t('homepage.common.products')}
            </span>

            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              className="ms-auto flex items-center gap-1.5 sm:gap-2 h-9 px-3 sm:px-4 rounded-xl bg-ecommerce-purple hover:bg-ecommerce-purple/90 text-white text-xs font-semibold transition-all hover:scale-105 active:scale-95 shadow-sm shrink-0"
            >
              <GitCompareArrows size={14} />
              <span className="whitespace-nowrap">{t('homepage.common.compare')}</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
