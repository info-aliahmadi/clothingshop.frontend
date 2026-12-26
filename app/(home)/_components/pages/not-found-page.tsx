'use client';

import Link from 'next/link';
import {motion} from 'framer-motion';
import {Home, ShoppingBag} from 'lucide-react';
import {useTranslations} from 'next-intl';
import {useTheme} from 'next-themes';
import {useEffect, useState} from 'react';

import BrandLogo from '@(home)/_components/ecommerce/brand-logo';
import {Button} from '@(home)/_components/ui/button';

const float = (delay: number, y = 14, duration = 4.2) => ({
  animate: {
    y: [0, -y, 0],
    rotate: [0, 6, -4, 0],
  },
  transition: {
    duration,
    repeat: Infinity,
    ease: 'easeInOut' as const,
    delay,
  },
});

export default function NotFoundPage() {
  const t = useTranslations('homepage.notFoundPage');
  const {resolvedTheme} = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === 'dark';

  return (
    <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(ellipse_at_top,_#E0F2FE_0%,_#F0F9FF_45%,_#FFF7ED_100%)] dark:bg-[radial-gradient(ellipse_at_top,_#132337_0%,_#0B1120_48%,_#111827_100%)]">
      {/* Soft atmosphere blobs */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -start-20 h-72 w-72 rounded-full bg-primary/20 blur-3xl dark:bg-primary/25"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute top-1/3 -end-16 h-80 w-80 rounded-full bg-[#FDB825]/25 blur-3xl dark:bg-[#FBBF24]/15"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-20 start-1/4 h-64 w-64 rounded-full bg-[#33B496]/20 blur-3xl dark:bg-[#14B8A6]/15"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 hidden dark:block bg-[radial-gradient(circle_at_center,_transparent_35%,_rgba(0,0,0,0.35)_100%)]"
      />

      {/* Floating play shapes */}
      <motion.span
        aria-hidden
        className="pointer-events-none absolute top-[18%] start-[12%] h-4 w-4 rounded-full bg-[#FC6562] dark:bg-[#F472B6]/90 dark:shadow-[0_0_18px_rgba(244,114,182,0.35)]"
        {...float(0.2, 18, 3.6)}
      />
      <motion.span
        aria-hidden
        className="pointer-events-none absolute top-[28%] end-[16%] h-3 w-3 rounded-full bg-[#33B496] dark:bg-[#34D399] dark:shadow-[0_0_16px_rgba(52,211,153,0.3)]"
        {...float(0.8, 12, 4.4)}
      />
      <motion.span
        aria-hidden
        className="pointer-events-none absolute bottom-[22%] start-[18%] h-5 w-5 rotate-12 rounded-md bg-[#FDB825]/90 dark:bg-[#FBBF24] dark:shadow-[0_0_18px_rgba(251,191,36,0.28)]"
        {...float(1.1, 16, 5)}
      />
      <motion.span
        aria-hidden
        className="pointer-events-none absolute bottom-[30%] end-[12%] h-6 w-6 rounded-full border-4 border-primary/40 dark:border-primary/55 dark:shadow-[0_0_20px_rgba(59,130,246,0.25)]"
        {...float(0.4, 10, 3.8)}
      />

      <main className="relative z-10 mx-auto flex min-h-screen w-full max-w-3xl flex-col items-center justify-center px-6 py-16 text-center">
        <motion.div
          initial={{opacity: 0, y: -12}}
          animate={{opacity: 1, y: 0}}
          transition={{duration: 0.45, ease: 'easeOut'}}
          className="mb-8"
        >
          <BrandLogo
            href="/"
            variant={isDark ? 'dark' : 'light'}
            markClassName="w-12 h-12"
            className="scale-110 sm:scale-125"
          />
        </motion.div>

        <motion.div
          initial={{opacity: 0, scale: 0.86}}
          animate={{opacity: 1, scale: 1}}
          transition={{duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: 0.08}}
          className="relative mb-6"
        >
          <motion.p
            className="font-qilka select-none text-[7.5rem] leading-none tracking-tight text-[#1B2F5B]/12 sm:text-[10rem] dark:text-primary/20"
            animate={{y: [0, -8, 0]}}
            transition={{duration: 5, repeat: Infinity, ease: 'easeInOut'}}
            aria-hidden
          >
            404
          </motion.p>
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.span
              className="font-qilka text-6xl sm:text-7xl drop-shadow-none dark:drop-shadow-[0_0_28px_rgba(59,130,246,0.25)]"
              initial={{opacity: 0, y: 18}}
              animate={{opacity: 1, y: 0}}
              transition={{delay: 0.2, duration: 0.45}}
            >
              <span className="text-[#1B2F5B] dark:text-[#E2E8F0]">4</span>
              <span className="text-[#FDB825] dark:text-[#FBBF24]">0</span>
              <span className="text-[#FC6562] dark:text-[#F472B6]">4</span>
            </motion.span>
          </div>
        </motion.div>

        <motion.h1
          initial={{opacity: 0, y: 16}}
          animate={{opacity: 1, y: 0}}
          transition={{delay: 0.28, duration: 0.4}}
          className="max-w-xl text-2xl font-bold tracking-tight text-ecommerce-text-primary sm:text-3xl"
        >
          {t('title')}
        </motion.h1>

        <motion.p
          initial={{opacity: 0, y: 16}}
          animate={{opacity: 1, y: 0}}
          transition={{delay: 0.36, duration: 0.4}}
          className="mt-3 max-w-md text-sm leading-relaxed text-ecommerce-text-secondary sm:text-base"
        >
          {t('subtitle')}
        </motion.p>

        <motion.div
          initial={{opacity: 0, y: 18}}
          animate={{opacity: 1, y: 0}}
          transition={{delay: 0.46, duration: 0.4}}
          className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center"
        >
          <Button
            asChild
            size="lg"
            className="h-12 rounded-xl bg-primary px-7 text-base font-semibold text-primary-foreground shadow-md shadow-primary/25 transition-transform hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/30 dark:shadow-primary/20 dark:hover:shadow-primary/30"
          >
            <Link href="/">
              <Home className="size-4" />
              {t('backHome')}
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            size="lg"
            className="h-12 rounded-xl border-ecommerce-border bg-white/70 px-7 text-base font-semibold text-ecommerce-text-primary backdrop-blur-sm hover:bg-white dark:border-primary/25 dark:bg-ecommerce-surface/80 dark:text-ecommerce-text-primary dark:hover:bg-ecommerce-surface-hover dark:hover:border-primary/40"
          >
            <Link href="/products">
              <ShoppingBag className="size-4" />
              {t('browseProducts')}
            </Link>
          </Button>
        </motion.div>
      </main>
    </div>
  );
}
