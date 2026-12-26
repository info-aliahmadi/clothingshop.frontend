'use client';

import { Send, Sparkles, Mail, ShieldCheck, CheckCircle2, Hexagon, Triangle, Circle, Square } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { useState, useEffect, useRef, useCallback } from 'react';
import { toast } from 'sonner';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { useTranslations } from 'next-intl';
import HomePageService from '../../_services/HomePageService';
import {isValidEmail, normalizeEmail} from '../../_lib/utils';
import {INPUT_LIMITS} from '../../_lib/input-limits';

function AnimatedCounter({ target, suffix = '' }: { target: number; suffix?: string }) {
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
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) {
        requestAnimationFrame(update);
      }
    }

    requestAnimationFrame(update);
  }, [isInView, target]);

  return (
    <span ref={ref}>
      {count.toLocaleString()}{suffix}
    </span>
  );
}

const CONFETTI_COLORS = [
  '#E63946', '#FFC107', '#20B2AA', '#6A5ACD', '#FF69B4', '#10B981',
  '#E63946', '#FFC107', '#20B2AA', '#6A5ACD', '#FF69B4', '#10B981',
];

interface ConfettiParticle {
  id: number;
  color: string;
  x: number;
  y: number;
  rotation: number;
  scale: number;
  width: number;
  height: number;
}

function generateConfetti(): ConfettiParticle[] {
  return Array.from({ length: 12 }, (_, i) => ({
    id: i,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    x: (Math.random() - 0.5) * 300,
    y: (Math.random() - 0.7) * 250,
    rotation: Math.random() * 720 - 360,
    scale: 0.5 + Math.random() * 0.5,
    width: 6 + Math.random() * 6,
    height: 4 + Math.random() * 8,
  }));
}

export function NewsletterSection() {
  const t = useTranslations();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [confettiParticles] = useState<ConfettiParticle[]>(generateConfetti);

  const cardRef = useRef<HTMLDivElement>(null);
  const isCardInView = useInView(cardRef, { once: true });

  const revertTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedEmail = normalizeEmail(email);
    if (!normalizedEmail) return;
    if (!isValidEmail(normalizedEmail)) {
      toast.error(t('homepage.newsletter.invalidEmail'));
      return;
    }
    setIsLoading(true);
    try {
      const service = new HomePageService();
      const result = await service.subscribe({ email: normalizedEmail });
      if (result.succeeded) {
        setIsSubscribed(true);
        setEmail('');
        toast.success(t('homepage.newsletter.success'));
      } else {
        toast.error(result.message || t('homepage.newsletter.error'));
      }
    } catch {
      toast.error(t('homepage.newsletter.error'));
    } finally {
      setIsLoading(false);
      if (revertTimerRef.current) clearTimeout(revertTimerRef.current);
      revertTimerRef.current = setTimeout(() => {
        setIsSubscribed(false);
      }, 3000);
    }
  }, [email, t]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (revertTimerRef.current) clearTimeout(revertTimerRef.current);
    };
  }, []);

  const shapes = [
    { Icon: Hexagon, size: 32, className: 'top-4 right-[15%] text-white/10' },
    { Icon: Triangle, size: 24, className: 'top-8 left-[10%] text-white/8' },
    { Icon: Circle, size: 20, className: 'bottom-6 right-[25%] text-white/12' },
    { Icon: Square, size: 18, className: 'bottom-4 left-[20%] text-white/8' },
    { Icon: Hexagon, size: 16, className: 'top-1/2 right-[8%] text-white/10' },
  ];

  const extraShapes = [
    { size: 'w-6 h-6', className: 'top-[20%] right-[35%] bg-ecommerce-red/20 rounded-full' },
    { size: 'w-3 h-3', className: 'bottom-[25%] left-[30%] bg-ecommerce-teal/20 rounded-full' },
    { size: 'w-4 h-4', className: 'top-[40%] left-[5%] bg-ecommerce-amber/15 rounded-full' },
    { size: 'w-2 h-2', className: 'top-[15%] left-[45%] bg-white/15 rounded-full' },
    { size: 'w-5 h-5', className: 'bottom-[15%] right-[15%] bg-ecommerce-purple/15 rounded-full' },
  ];

  return (
    <section className="bg-white py-10 sm:py-16 dark:bg-ecommerce-surface">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          ref={cardRef}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="glass relative overflow-hidden rounded-2xl p-5 ring-1 ring-white/20 animated-gradient-bg sm:rounded-3xl sm:p-8 lg:p-12"
          style={{
            background: 'linear-gradient(-45deg, #6A5ACD, #7C3AED, #8B5CF6, #20B2AA, #6A5ACD)',
            backgroundSize: '400% 400%',
          }}
        >
          {isCardInView && (
            <motion.div
              className="pointer-events-none absolute inset-0 z-10 rounded-2xl sm:rounded-3xl"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 1, 0] }}
              transition={{ duration: 2.5, ease: 'easeInOut', times: [0, 0.1, 0.6, 1] }}
            >
              <div
                className="absolute inset-0 rounded-2xl sm:rounded-3xl"
                style={{
                  background:
                    'linear-gradient(105deg, transparent 30%, rgba(255,255,255,0.15) 50%, transparent 70%)',
                  backgroundSize: '200% 100%',
                  animation: 'shimmer 2s ease-in-out forwards',
                }}
              />
            </motion.div>
          )}

          {/* Decorative shapes — desktop only to keep mobile clean */}
          <div className="pointer-events-none absolute inset-0 hidden sm:block">
            {extraShapes.map((shape, i) => (
              <div
                key={`extra-${i}`}
                className={`absolute ${shape.size} ${shape.className} floating-shape`}
                style={{animationDelay: `${-i * 1.5}s`}}
              />
            ))}
            {shapes.map((shape, i) => (
              <div key={i} className={`absolute ${shape.className} floating-shape`}>
                <shape.Icon size={shape.size} />
              </div>
            ))}
          </div>

          <div className="absolute top-0 end-0 h-40 w-40 -translate-y-1/2 translate-x-1/3 rounded-full bg-white/5 blur-2xl sm:h-64 sm:w-64 sm:translate-x-1/2" />
          <div className="absolute bottom-0 start-0 h-32 w-32 translate-y-1/2 -translate-x-1/3 rounded-full bg-white/5 blur-2xl sm:h-48 sm:w-48 sm:-translate-x-1/2" />
          <div className="absolute top-1/2 left-1/2 hidden h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/3 blur-3xl sm:block" />

          <div className="relative flex flex-col items-center gap-6 sm:gap-8 lg:flex-row">
            <div className="w-full flex-1 text-center lg:text-start">
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: 0.1 }}
                className="mb-3 inline-flex max-w-full items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm sm:mb-4 sm:gap-2 sm:px-3 sm:text-sm"
              >
                <Mail size={13} className="shrink-0" />
                <Sparkles size={13} className="shrink-0" />
                <span className="truncate">{t('homepage.newsletter.exclusiveAccess')}</span>
              </motion.div>
              <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl lg:text-3xl">
                {t('homepage.newsletter.title')}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-white/70 lg:mx-0">
                {t('homepage.newsletter.subtitle')}
              </p>
              {/* Subscriber count with count-up animation */}
              {/* <div className="flex items-center gap-2 mt-4 justify-center lg:justify-start">
                <div className="relative"> */}
                  {/* Breathing glow around avatar group */}
                  {/* <motion.div
                    className="absolute -inset-1.5 rounded-full bg-white/10 blur-sm"
                    animate={{ opacity: [0.3, 0.7, 0.3], scale: [1, 1.08, 1] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  />
                  <div className="relative flex -space-x-2">
                    {['bg-ecommerce-red', 'bg-ecommerce-amber', 'bg-ecommerce-teal', 'bg-ecommerce-purple'].map((bg, i) => (
                      <div key={i} className={`w-6 h-6 rounded-full ${bg} border-2 border-white/30 flex items-center justify-center`}>
                        <span className="text-[8px] text-white font-bold">{String.fromCharCode(65 + i)}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <span className="text-xs text-white/60">
                  {t('homepage.newsletter.subscribers', { count: '15,000' })}
                </span>
              </div> */}

              {/* Social proof */}
              {/* <div className="flex items-center gap-1.5 mt-3 justify-center lg:justify-start">
                <ShieldCheck size={13} className="text-white/40" />
                <span className="text-xs text-white/40">{t('homepage.newsletter.trustedBy')}</span>
              </div> */}
            </div>

            <motion.div
              className="w-full max-w-md lg:max-w-md"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <AnimatePresence mode="wait">
                {isSubscribed ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.4, type: 'spring', stiffness: 200, damping: 20 }}
                    className="relative flex flex-col items-center justify-center py-4 sm:py-6"
                  >
                    {/* Confetti burst */}
                    {confettiParticles.map((particle) => (
                      <motion.div
                        key={particle.id}
                        className="absolute rounded-sm"
                        style={{
                          width: particle.width,
                          height: particle.height,
                          backgroundColor: particle.color,
                          top: '50%',
                          left: '50%',
                          borderRadius: Math.random() > 0.5 ? '50%' : '2px',
                        }}
                        initial={{ x: 0, y: 0, rotate: 0, opacity: 1, scale: 0 }}
                        animate={{
                          x: particle.x,
                          y: particle.y,
                          rotate: particle.rotation,
                          opacity: 0,
                          scale: particle.scale,
                        }}
                        transition={{
                          duration: 1.5,
                          ease: 'easeOut',
                        }}
                      />
                    ))}

                    {/* Animated checkmark circle */}
                    <motion.div
                      className="w-16 h-16 rounded-full bg-ecommerce-emerald flex items-center justify-center mb-4 shadow-lg shadow-ecommerce-emerald/30"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 15, delay: 0.1 }}
                    >
                      <motion.svg
                        width="28"
                        height="28"
                        viewBox="0 0 28 28"
                        fill="none"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.4, delay: 0.3 }}
                      >
                        <motion.path
                          d="M7 14.5L11.5 19L21 9"
                          stroke="white"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.4, delay: 0.3 }}
                        />
                      </motion.svg>
                    </motion.div>

                    <motion.h3
                      className="text-xl font-bold text-white"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 }}
                    >
                      {t('homepage.newsletter.successTitle')}
                    </motion.h3>
                    <motion.p
                      className="text-white/70 text-sm mt-1 text-center"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 }}
                    >
                      {t('homepage.newsletter.successDesc')}
                    </motion.p>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    onSubmit={handleSubmit}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.3 }}
                    className="w-full"
                  >
                    <div className="flex flex-col gap-2.5 sm:flex-row sm:gap-2">
                      <div className="relative min-w-0 flex-1">
                        <Mail
                          size={16}
                          className="pointer-events-none absolute start-3.5 top-1/2 z-10 -translate-y-1/2 text-white/40"
                        />
                        <Input
                          type="email"
                          placeholder={t('homepage.newsletter.placeholder')}
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          maxLength={INPUT_LIMITS.subscribeEmail}
                          className="h-12 rounded-xl border-white/20 bg-white/15 pe-4 ps-10 text-base text-white backdrop-blur-sm transition-all duration-200 placeholder:text-white/50 focus-visible:border-white/40 focus-visible:ring-2 focus-visible:ring-white/30 sm:text-sm"
                        />
                      </div>
                      <Button
                        type="submit"
                        disabled={isLoading}
                        className="h-12 w-full shrink-0 rounded-xl bg-white px-6 font-semibold text-ecommerce-purple transition-all duration-200 hover:bg-white/90 hover:shadow-[0_0_20px_rgba(255,255,255,0.3)] active:scale-95 btn-shine sm:w-auto sm:hover:scale-105"
                      >
                        {isLoading ? (
                          <div className="h-4 w-4 animate-spin rounded-full border-2 border-ecommerce-purple/25 border-t-ecommerce-purple" />
                        ) : (
                          <>
                            {t('homepage.newsletter.subscribe')}
                            <Send size={16} className="ms-2" />
                          </>
                        )}
                      </Button>
                    </div>

                    <div className="mt-3 flex items-start justify-center gap-1.5 text-center sm:items-center lg:justify-start lg:text-start">
                      <CheckCircle2 size={12} className="mt-0.5 shrink-0 text-white/40 sm:mt-0" />
                      <span className="text-[11px] leading-relaxed text-white/40 sm:text-xs">
                        {t('homepage.newsletter.privacyNote')}
                      </span>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}