'use client';

import {useLayoutEffect, useRef, useState} from 'react';
import {useQuery} from '@tanstack/react-query';
import {motion} from 'framer-motion';
import {useTranslations} from 'next-intl';
import Link from 'next/link';
import HomePageService from '../../_services/HomePageService';
import {GetImage} from '../../_lib/utils';
import ManufacturerDisplayModel from '../../_types/Product/ManufacturerDisplayModel';

const ACCENT_COLORS = [
  '#E63946',
  '#6A5ACD',
  '#20B2AA',
  '#FFC107',
  '#FF69B4',
  '#10B981',
  '#E63946',
  '#6A5ACD',
];

function BrandItem({
  brand,
  color,
}: {
  brand: ManufacturerDisplayModel;
  color: string;
}) {
  const imageUrl = GetImage(brand.imagePreview);
  const initial = brand.name?.[0]?.toUpperCase() ?? '?';

  return (
    <Link
      href={`/products?brands=${brand.id}`}
      className="flex items-center shrink-0 opacity-50 hover:opacity-100 transition-opacity duration-300 group"
    >
      <div
        className="px-5 py-3.5 rounded-xl bg-ecommerce-surface-hover border border-ecommerce-border/50 hover:scale-105 transition-all duration-300 flex items-center gap-3.5"
        style={{
          ['--brand-color' as string]: color,
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLDivElement).style.borderColor =
            `${color}4D`;
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLDivElement).style.borderColor = '';
        }}
      >
        <div
          className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl flex items-center justify-center overflow-hidden bg-white dark:bg-ecommerce-surface shadow-sm transition-shadow duration-300 group-hover:shadow-[0_0_12px_var(--brand-color)]"
          style={!imageUrl ? {backgroundColor: color} : undefined}
        >
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={brand.name}
              className="w-full h-full object-contain"
              loading="lazy"
            />
          ) : (
            <span className="text-white text-xl font-bold">{initial}</span>
          )}
        </div>
        <div className="flex flex-col items-start">
          <span
            className="text-base sm:text-lg font-bold tracking-tight whitespace-nowrap text-ecommerce-text-primary transition-colors duration-300 group-hover:!text-transparent"
            style={{
              backgroundImage: `linear-gradient(to right, #171717, ${color})`,
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
            }}
          >
            {brand.name}
          </span>
        </div>
      </div>
    </Link>
  );
}

/**
 * Infinite “circle” marquee:
 * - One horizontal row only (flex-nowrap)
 * - Brand list is repeated so the strip is always longer than the viewport
 * - Animation moves by exactly one list width, then resets — visually identical,
 *   so last brand is always followed by the first with the same gap
 */
export function BrandMarquee() {
  const t = useTranslations();
  const viewportRef = useRef<HTMLDivElement>(null);
  const unitRef = useRef<HTMLDivElement>(null);
  const [unitWidth, setUnitWidth] = useState(0);
  const [repeatCount, setRepeatCount] = useState(2);

  const {data: manufacturers = []} = useQuery({
    queryKey: ['manufacturers'],
    queryFn: async () => {
      const service = new HomePageService();
      const result = await service.getAllManufacturers();
      const items = result.succeeded ? (result.data ?? []) : [];
      return items.sort(
        (a: ManufacturerDisplayModel, b: ManufacturerDisplayModel) =>
          a.displayOrder - b.displayOrder,
      );
    },
  });

  useLayoutEffect(() => {
    const unit = unitRef.current;
    const viewport = viewportRef.current;
    if (!unit || !viewport || manufacturers.length === 0) return;

    const measure = () => {
      const width = unit.offsetWidth;
      const viewportWidth = viewport.clientWidth;
      if (width <= 0) return;

      setUnitWidth(width);
      // Always ≥2; add more if one loop is shorter than the screen (avoids a visible “end”).
      setRepeatCount(Math.max(2, Math.ceil(viewportWidth / width) + 1));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(unit);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [manufacturers]);

  if (manufacturers.length === 0) return null;

  const duration = Math.max(16, unitWidth / 40);

  return (
    <section className="py-8 sm:py-10 bg-white dark:bg-ecommerce-surface border-y border-ecommerce-border overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6">
        <p className="text-center text-[11px] font-semibold uppercase tracking-[0.2em] text-ecommerce-text-muted">
          {t('homepage.brandMarquee.subtitle')}
        </p>
      </div>

      <div className="h-px bg-gradient-to-r from-transparent via-ecommerce-border to-transparent mb-6" />

      {/* LTR so RTL pages don’t reverse the strip and break the loop seam.
          Vertical padding keeps hover:scale-105 from being clipped by overflow-x. */}
      <div
        ref={viewportRef}
        className="relative overflow-x-hidden overflow-y-visible py-4"
        dir="ltr"
      >
        <div className="pointer-events-none absolute start-0 top-0 bottom-0 z-10 w-24 bg-gradient-to-e from-white to-transparent dark:from-ecommerce-surface" />
        <div className="pointer-events-none absolute end-0 top-0 bottom-0 z-10 w-24 bg-gradient-to-s from-white to-transparent dark:from-ecommerce-surface" />

        <motion.div
          className="flex w-max flex-nowrap"
          animate={unitWidth > 0 ? {x: [0, -unitWidth]} : {x: 0}}
          transition={{
            duration,
            repeat: Infinity,
            ease: 'linear',
            repeatType: 'loop',
          }}
        >
          {Array.from({length: repeatCount}, (_, copyIndex) => (
            <div
              key={copyIndex}
              ref={copyIndex === 0 ? unitRef : undefined}
              className="flex shrink-0 flex-nowrap items-center gap-12 pe-12 sm:gap-16 sm:pe-16"
              aria-hidden={copyIndex > 0 || undefined}
            >
              {manufacturers.map((brand, i) => (
                <BrandItem
                  key={`${copyIndex}-${brand.id}`}
                  brand={brand}
                  color={ACCENT_COLORS[i % ACCENT_COLORS.length]}
                />
              ))}
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
