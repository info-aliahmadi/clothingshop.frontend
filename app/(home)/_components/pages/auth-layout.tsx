'use client';

import {type LucideIcon, ArrowLeft, Headphones, Home, ShieldCheck, Truck} from 'lucide-react';
import {motion} from 'framer-motion';
import {useTranslations} from 'next-intl';
import Link from 'next/link';
import CONFIG from '@root/config';

const FEATURES: {icon: LucideIcon; labelKey: 'secureCheckout' | 'fastDelivery' | 'support247'}[] = [
  {icon: ShieldCheck, labelKey: 'secureCheckout'},
  {icon: Truck, labelKey: 'fastDelivery'},
  {icon: Headphones, labelKey: 'support247'},
];

const containerVariants = {
  hidden: {opacity: 0},
  visible: {
    opacity: 1,
    transition: {staggerChildren: 0.1, delayChildren: 0.15},
  },
} as const;

const itemVariants = {
  hidden: {opacity: 0, y: 20},
  visible: {
    opacity: 1,
    y: 0,
    transition: {duration: 0.4, ease: 'easeOut' as const},
  },
} as const;

const panelVariants = {
  hidden: {opacity: 0, x: -60},
  visible: {
    opacity: 1,
    x: 0,
    transition: {duration: 0.5, ease: 'easeOut' as const},
  },
} as const;

type AuthLayoutProps = {
  panelTitle: string;
  panelSubtitle: string;
  formTitle: string;
  formSubtitle: string;
  formIcon: React.ReactNode;
  backHref?: string;
  backLabel: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
};

/**
 * Shared split layout for login / register / forgot-password pages.
 */
export default function AuthLayout({
  panelTitle,
  panelSubtitle,
  formTitle,
  formSubtitle,
  formIcon,
  backHref = '/',
  backLabel,
  footer,
  children,
}: Readonly<AuthLayoutProps>) {
  const tFeatures = useTranslations('homepage.auth.login');

  return (
    <div className="auth-page min-h-screen flex">
      <motion.div
        initial="hidden"
        animate="visible"
        variants={panelVariants}
        className="auth-side-panel hidden lg:flex lg:w-[480px] xl:w-[520px] relative overflow-hidden flex-col justify-between p-12 border-e border-ecommerce-border"
      >
        <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-primary/15 dark:bg-primary/20 blur-2xl" />
        <div className="absolute bottom-16 right-0 w-96 h-96 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full border border-primary/15" />

        <div className="relative z-10">
          <Link href="/" className="flex items-center gap-3 mb-6">
            <div className="w-16 h-16 rounded-2xl bg-white dark:bg-ecommerce-surface flex items-center justify-center shadow-lg shadow-black/5 dark:shadow-black/30 p-2.5">
              <img
                src="/images/clothshop.svg"
                alt={CONFIG.APP_NAME}
                width={48}
                height={48}
                className="w-full h-full object-contain"
              />
            </div>
            <span className="font-qilka text-2xl leading-none text-ecommerce-text-primary">
              <span>{CONFIG.APP_NAME}</span>
            </span>
          </Link>

          <h1 className="text-ecommerce-text-primary text-3xl font-bold leading-tight mb-3">
            {panelTitle}
          </h1>
          <p className="text-ecommerce-text-secondary text-lg leading-relaxed">
            {panelSubtitle}
          </p>
        </div>

        <div className="relative z-10 space-y-5">
          {FEATURES.map(({icon: Icon, labelKey}) => (
            <div key={labelKey} className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-white/80 dark:bg-ecommerce-surface-hover border border-ecommerce-border shadow-sm flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-primary" />
              </div>
              <span className="text-ecommerce-text-primary text-sm font-medium">
                {tFeatures(labelKey)}
              </span>
            </div>
          ))}
        </div>

        <p className="relative z-10 text-ecommerce-text-muted text-xs">
          &copy; {new Date().getFullYear()} {CONFIG.APP_NAME}
        </p>
      </motion.div>

      <div className="flex-1 flex items-center justify-center px-6 py-12 sm:px-12">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={containerVariants}
          className="w-full max-w-md"
        >
          <motion.div variants={itemVariants} className="mb-8">
            <Link
              href={backHref}
              className="group inline-flex items-center gap-3 text-base font-semibold text-ecommerce-text-primary transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 rounded-lg"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md shadow-primary/25 transition-transform group-hover:scale-105">
                {backHref === '/' ? (
                  <Home className="h-5 w-5" strokeWidth={2.25} />
                ) : (
                  <ArrowLeft className="h-5 w-5 rtl:rotate-180 transition-transform group-hover:-translate-x-0.5 rtl:group-hover:translate-x-0.5" strokeWidth={2.25} />
                )}
              </span>
              <span>{backLabel}</span>
            </Link>
          </motion.div>

          <motion.div variants={itemVariants} className="text-center mb-8">
            <div className="mx-auto flex items-center justify-center w-16 h-16 rounded-full bg-primary mb-4 shadow-lg shadow-primary/25">
              {formIcon}
            </div>
            <h2 className="text-ecommerce-text-primary text-2xl font-bold mb-2">
              {formTitle}
            </h2>
            <p className="text-ecommerce-text-muted text-sm">{formSubtitle}</p>
          </motion.div>

          <motion.div variants={itemVariants}>{children}</motion.div>

          {footer ? (
            <motion.div variants={itemVariants} className="mt-6 text-center">
              {footer}
            </motion.div>
          ) : null}
        </motion.div>
      </div>
    </div>
  );
}
