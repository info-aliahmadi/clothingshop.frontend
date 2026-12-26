'use client';

import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ZoomIn } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Lightbox from 'yet-another-react-lightbox';
import Zoom from 'yet-another-react-lightbox/plugins/zoom';
import 'yet-another-react-lightbox/styles.css';
import { getThumbnailName } from '@root/app/(home)/_lib/utils';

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

export default function ImageGallery({
  images,
  productName,
}: Readonly<{
  images: string[];
  productName: string;
}>) {
  const t = useTranslations();
  const canHoverZoom = useFinePointer();
  const [selectedImage, setSelectedImage] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const handleZoomMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!canHoverZoom) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      setZoomPos({ x, y });
    },
    [canHoverZoom],
  );

  const openLightbox = useCallback(() => {
    setIsZoomed(false);
    setLightboxOpen(true);
  }, []);

  return (
    <>
      <div
        className={`relative aspect-square rounded-2xl overflow-hidden bg-ecommerce-surface-hover dark:bg-[#252836] border border-ecommerce-border mb-3 ${canHoverZoom ? 'cursor-crosshair' : 'cursor-zoom-in'}`}
        onMouseEnter={() => {
          if (canHoverZoom) setIsZoomed(true);
        }}
        onMouseLeave={() => setIsZoomed(false)}
        onMouseMove={handleZoomMove}
        onClick={openLightbox}
      >
        <AnimatePresence mode="wait">
          <motion.img
            key={selectedImage}
            src={images[selectedImage]}
            alt={`${productName} - ${selectedImage + 1}`}
            className="w-full h-full object-cover transition-transform duration-300"
            style={
              canHoverZoom && isZoomed && !lightboxOpen
                ? {
                  transform: 'scale(2)',
                  transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                }
                : undefined
            }
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            draggable={false}
          />
        </AnimatePresence>

        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            openLightbox();
          }}
          className="absolute bottom-3 end-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 dark:bg-ecommerce-surface/90 text-ecommerce-text-primary shadow-lg"
          aria-label={t('homepage.productDetail.zoomImage')}
        >
          <ZoomIn size={16} />
        </button>

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                setIsZoomed(false);
                setSelectedImage((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute start-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/80 dark:bg-ecommerce-surface/80 flex items-center justify-center shadow-lg hover:bg-white dark:hover:bg-ecommerce-surface transition-colors z-10"
              aria-label="Previous image"
            >
              <ChevronLeft size={18} className="text-ecommerce-text-primary rtl:rotate-180" />
            </button>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                setIsZoomed(false);
                setSelectedImage((prev) => (prev + 1) % images.length);
              }}
              className="absolute end-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/80 dark:bg-ecommerce-surface/80 flex items-center justify-center shadow-lg hover:bg-white dark:hover:bg-ecommerce-surface transition-colors z-10"
              aria-label="Next image"
            >
              <ChevronLeft size={18} className="text-ecommerce-text-primary rtl:rotate-180 rotate-180" />
            </button>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
          {images.map((img, idx) => (
            <button
              type="button"
              key={`${img}-${idx}`}
              onClick={() => {
                setIsZoomed(false);
                setSelectedImage(idx);
              }}
              className={`flex-shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 transition-all duration-200 ${idx === selectedImage
                ? 'border-ecommerce-red ring-2 ring-ecommerce-red/20'
                : 'border-ecommerce-border hover:border-ecommerce-text-muted'
                }`}
            >
              <img
                src={getThumbnailName(img)}
                alt={`${productName} thumbnail ${idx + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      <Lightbox
        open={lightboxOpen}
        close={() => setLightboxOpen(false)}
        index={selectedImage}
        slides={images.map((src, index) => ({
          src,
          alt: `${productName} - ${index + 1}`,
        }))}
        plugins={[Zoom]}
        zoom={{
          maxZoomPixelRatio: 4,
          scrollToZoom: true,
          pinchZoomV4: true,
        }}
        carousel={{ finite: images.length <= 1 }}
        controller={{ closeOnBackdropClick: true }}
        on={{
          view: ({ index }) => setSelectedImage(index),
        }}
        styles={{ container: { backgroundColor: 'rgba(15, 23, 42, 0.94)' } }}
      />
    </>
  );
}
