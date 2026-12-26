'use client';

import { motion, useInView } from 'framer-motion';
import { Truck, Shield, RotateCcw, Headphones, BadgePercent, Zap, ShieldCheck } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { useTranslations } from 'next-intl';
import CurrencyViewer from '@root/utils/CurrencyViewer';
import CONFIG from '@root/config';

function AnimatedMetric({ value, suffix = '' }: Readonly<{ value: number; suffix: string }>) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;
    const duration = 1500;
    const startTime = performance.now();
    function update(currentTime: number) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * value));
      if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  }, [isInView, value]);

  return <span ref={ref} className="count-up">{count.toLocaleString()}{suffix}</span>;
}

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const cardVariants: any = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: 'easeOut' },
  },
};

type TrustFeature = {
  icon: typeof Truck;
  title: string;
  description: string;
  metric: string;
  metricValue: number;
  metricSuffix: string;
  showApprox?: boolean;
  bgClass: string;
  iconClass: string;
  metricClass: string;
};

export function TrustSection() {
  const t = useTranslations('homepage.trust');

  const features: TrustFeature[] = [
    {
      icon: Truck,
      title: t('freeShipping'),
      description: t('freeShippingDescription', {
        amount: CurrencyViewer(CONFIG.FREE_SHIPPING_THRESHOLD, CONFIG.DEFAULT_CURRENCY),
      }),
      metric: t('metricFree'),
      metricValue: 0,
      metricSuffix: '',
      bgClass: 'bg-ecommerce-amber/10',
      iconClass: 'text-ecommerce-amber',
      metricClass: 'text-ecommerce-amber',
    },
    {
      icon: Shield,
      title: t('securePayment'),
      description: t('securePaymentDescription'),
      metric: t('metricSecure'),
      metricValue: 100,
      metricSuffix: '%',
      bgClass: 'bg-ecommerce-red/10',
      iconClass: 'text-ecommerce-red',
      metricClass: 'text-ecommerce-red',
    },
    {
      icon: RotateCcw,
      title: t('easyReturns'),
      description: t('easyReturnsDescription'),
      metric: t('metricReturns', { count: 30 }),
      metricValue: 30,
      metricSuffix: t('daysSuffix'),
      bgClass: 'bg-ecommerce-teal/10',
      iconClass: 'text-ecommerce-teal',
      metricClass: 'text-ecommerce-teal',
    },
    {
      icon: Headphones,
      title: t('support'),
      description: t('supportDescription'),
      metric: t('metricSupport'),
      metricValue: 0,
      metricSuffix: '',
      bgClass: 'bg-ecommerce-purple/10',
      iconClass: 'text-ecommerce-purple',
      metricClass: 'text-ecommerce-purple',
    },
    {
      icon: BadgePercent,
      title: t('bestPrices'),
      description: t('bestPricesDescription'),
      metric: t('metricProducts'),
      metricValue: 50,
      metricSuffix: t('thousandsSuffix'),
      showApprox: true,
      bgClass: 'bg-ecommerce-rose/10',
      iconClass: 'text-ecommerce-rose',
      metricClass: 'text-ecommerce-rose',
    },
    {
      icon: Zap,
      title: t('fastDelivery'),
      description: t('fastDeliveryDescription'),
      metric: t('metricDelivery', { count: 3 }),
      metricValue: 0,
      metricSuffix: '',
      bgClass: 'bg-ecommerce-emerald/10',
      iconClass: 'text-ecommerce-emerald',
      metricClass: 'text-ecommerce-emerald',
    },
  ];

  return (
    <section className="py-14 sm:py-20 relative overflow-hidden bg-gradient-to-b from-transparent via-ecommerce-red/[0.02] to-transparent">
      {/* Background decorations */}
      <div className="absolute inset-0 grid-bg-pattern opacity-20 pointer-events-none" />
      <div className="absolute top-0 left-1/4 w-80 h-80 bg-ecommerce-purple/[0.04] rounded-full -translate-y-1/3 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-72 h-72 bg-ecommerce-amber/[0.05] rounded-full translate-y-1/3 blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-0 w-56 h-56 bg-ecommerce-emerald/[0.03] rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Section Header */}
        <div className="text-center mb-12 sm:mb-14">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-ecommerce-emerald/10 text-ecommerce-emerald text-xs font-semibold uppercase tracking-widest mb-3"
          >
            <ShieldCheck size={12} />
            {t('trust')}
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.05 }}
            className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-ecommerce-text-primary tracking-tight"
          >
            {t('title')}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="text-sm text-ecommerce-text-muted mt-3 max-w-lg mx-auto"
          >
            {t('subtitle')}
          </motion.p>
          {/* Decorative dot divider */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="mt-6 flex items-center justify-center gap-2"
          >
            <div className="h-px w-8 bg-ecommerce-border" />
            <div className="h-1.5 w-1.5 rounded-full bg-ecommerce-emerald" />
            <div className="h-px w-8 bg-ecommerce-border" />
          </motion.div>
        </div>

        {/* Feature Cards Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 sm:gap-5 lg:gap-6"
        >
          {features.map((feature) => (
            <motion.div
              key={feature.title}
              variants={cardVariants}
              className="scroll-reveal group bg-white dark:bg-ecommerce-surface rounded-2xl border border-ecommerce-border p-5 sm:p-6 premium-shadow hover:-translate-y-1 transition-transform duration-300 cursor-default text-center flex flex-col items-center"
            >
              {/* Icon container */}
              <div className={`w-12 h-12 rounded-xl ${feature.bgClass} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300`}>
                <feature.icon size={22} className={feature.iconClass} strokeWidth={1.8} />
              </div>

              {/* Title */}
              <h3 className="text-sm sm:text-base font-bold text-ecommerce-text-primary mb-3">
                {feature.title}
              </h3>

              {/* Description */}
              <p className="text-xs sm:text-sm text-ecommerce-text-muted leading-relaxed mb-5">
                {feature.description}
              </p>

              {/* Metric */}
              <div className="inline-flex items-center justify-center gap-1.5">
                {feature.metricValue > 0 ? (
                  <>
                    {feature.showApprox && (
                      <span className="text-xs font-medium text-ecommerce-text-muted">~</span>
                    )}
                    <span className={`text-lg sm:text-xl font-extrabold ${feature.metricClass}`}>
                      <AnimatedMetric value={feature.metricValue} suffix={feature.metricSuffix} />
                    </span>
                  </>
                ) : (
                  <span className={`text-lg sm:text-xl font-extrabold ${feature.metricClass}`}>
                    {feature.metric}
                  </span>
                )}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
