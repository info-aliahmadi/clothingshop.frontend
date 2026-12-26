'use client';

import {useCallback, useEffect, useState} from 'react';
import {AnimatePresence, motion} from 'framer-motion';
import {ChevronLeft, Heart, ZoomIn} from 'lucide-react';
import {useTranslations} from 'next-intl';
import Lightbox from 'yet-another-react-lightbox';
import Zoom from 'yet-another-react-lightbox/plugins/zoom';
import 'yet-another-react-lightbox/styles.css';
import {getThumbnailName} from '@root/app/(home)/_lib/utils';
import {Badge} from '../ui/badge';

function useFinePointer() {
  const [finePointer, setFinePointer] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setFinePointer(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  return finePointer;
}

interface QuickViewGalleryProps {
  images: string[];
  productName: string;
  discount: number;
  totalStock: number;
  wishlisted: boolean;
  handleWishlist: () => void;
}

export function QuickViewGallery({
  images,
  productName,
  discount,
  totalStock,
  wishlisted,
  handleWishlist,
}: Readonly<QuickViewGalleryProps>) {
  const t = useTranslations();
  const canHoverZoom = useFinePointer();
  const [selectedImage, setSelectedImage] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomPos, setZoomPos] = useState({x: 50, y: 50});
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    setSelectedImage(0);
    setIsZoomed(false);
    setLightboxOpen(false);
  }, [images]);

  const safeImages =
    images.length > 0 ? images : [''];
  const activeIndex = Math.min(selectedImage, safeImages.length - 1);

  const handleZoomMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!canHoverZoom) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      setZoomPos({x, y});
    },
    [canHoverZoom],
  );

  const openLightbox = useCallback(() => {
    setIsZoomed(false);
    setLightboxOpen(true);
  }, []);

  return (
    <div className="flex flex-col p-3 pt-12 sm:pt-3 md:p-4 md:pe-2">
      <div
        className={`relative aspect-[4/3] sm:aspect-square max-h-[42vh] sm:max-h-none w-full overflow-hidden rounded-2xl border border-ecommerce-border bg-ecommerce-surface-hover dark:bg-[#252836] ${
          canHoverZoom ? 'cursor-crosshair' : 'cursor-zoom-in'
        }`}
        onMouseEnter={() => {
          if (canHoverZoom) setIsZoomed(true);
        }}
        onMouseLeave={() => setIsZoomed(false)}
        onMouseMove={handleZoomMove}
        onClick={openLightbox}
      >
        <AnimatePresence mode="wait">
          <motion.img
            key={activeIndex}
            src={safeImages[activeIndex]}
            alt={`${productName} - ${activeIndex + 1}`}
            className="h-full w-full object-cover transition-transform duration-300"
            style={
              canHoverZoom && isZoomed && !lightboxOpen
                ? {
                    transform: 'scale(2)',
                    transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                  }
                : undefined
            }
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.2}}
            draggable={false}
          />
        </AnimatePresence>

        <div className="absolute top-2 start-11 z-10 flex flex-col gap-1.5">
          {discount > 0 && (
            <Badge className="rounded-lg border-0 bg-ecommerce-red px-2.5 py-1 text-xs font-bold text-white shadow-sm">
              {t('homepage.common.off', {percent: discount})}
            </Badge>
         )} 
          {totalStock > 0 && totalStock < 10 && (
            <Badge className=" rounded-lg border-0 bg-ecommerce-amber px-2.5 py-1 text-xs font-bold text-ecommerce-text-primary shadow-sm">
              {t('homepage.common.onlyLeft', {count: totalStock})}
            </Badge>
          )}
        </div>

        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            handleWishlist();
          }}
          className="absolute top-3 end-3 z-10 hidden h-10 w-10 items-center justify-center rounded-xl bg-white/90 shadow-md transition-transform hover:scale-110 dark:bg-ecommerce-surface/90 sm:flex"
          aria-label={t('homepage.common.addToWishlist')}
        >
          <Heart
            size={18}
            className={
              wishlisted
                ? 'fill-ecommerce-rose text-ecommerce-rose'
                : 'text-ecommerce-text-primary'
            }
          />
        </button>

        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            openLightbox();
          }}
          className="absolute bottom-3 end-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-ecommerce-text-primary shadow-lg dark:bg-ecommerce-surface/90"
          aria-label={t('homepage.productDetail.zoomImage')}
        >
          <ZoomIn size={16} />
        </button>

        {safeImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                setIsZoomed(false);
                setSelectedImage(
                  (prev) => (prev - 1 + safeImages.length) % safeImages.length,
                );
              }}
              className="absolute start-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 shadow-lg transition-colors hover:bg-white dark:bg-ecommerce-surface/80 dark:hover:bg-ecommerce-surface"
              aria-label={t('homepage.common.previous')}
            >
              <ChevronLeft
                size={18}
                className="text-ecommerce-text-primary rtl:rotate-180"
              />
            </button>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                setIsZoomed(false);
                setSelectedImage((prev) => (prev + 1) % safeImages.length);
              }}
              className="absolute end-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 shadow-lg transition-colors hover:bg-white dark:bg-ecommerce-surface/80 dark:hover:bg-ecommerce-surface"
              aria-label={t('homepage.common.next')}
            >
              <ChevronLeft
                size={18}
                className="text-ecommerce-text-primary rtl:rotate-180 rotate-180"
              />
            </button>
          </>
        )}
      </div>

      {safeImages.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
          {safeImages.map((img, idx) => (
            <button
              type="button"
              key={`${img}-${idx}`}
              onClick={() => {
                setIsZoomed(false);
                setSelectedImage(idx);
              }}
              className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition-all duration-200 sm:h-20 sm:w-20 ${
                idx === activeIndex
                  ? 'border-ecommerce-red ring-2 ring-ecommerce-red/20'
                  : 'border-ecommerce-border hover:border-ecommerce-text-muted'
              }`}
              aria-label={`${productName} thumbnail ${idx + 1}`}
            >
              <img
                src={getThumbnailName(img)}
                alt={`${productName} thumbnail ${idx + 1}`}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      <Lightbox
        open={lightboxOpen}
        close={() => setLightboxOpen(false)}
        index={activeIndex}
        slides={safeImages.map((src, index) => ({
          src,
          alt: `${productName} - ${index + 1}`,
        }))}
        plugins={[Zoom]}
        zoom={{
          maxZoomPixelRatio: 4,
          scrollToZoom: true,
          pinchZoomV4: true,
        }}
        carousel={{finite: safeImages.length <= 1}}
        controller={{closeOnBackdropClick: true}}
        on={{
          view: ({index}) => setSelectedImage(index),
        }}
        styles={{container: {backgroundColor: 'rgba(15, 23, 42, 0.94)'}}}
      />
    </div>
  );
}
