'use client';

import { useSyncExternalStore } from 'react';
import Link from 'next/link';
import { Home, LayoutGrid, ShoppingBag, Heart, User } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useCartStore, useWishlistStore, useUIStore, useAuthStore } from '../../_lib/store';
import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { useSession } from 'next-auth/react';
import { cn } from '../../_lib/utils';

function useMounted() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

interface NavItem {
  icon: typeof Home;
  id: string;
  href: string;
  action?: 'cart' | 'wishlist';
}

function resolveActiveTab(
  pathname: string,
  overlays: { cart: boolean; wishlist: boolean },
): string | null {
  if (overlays.cart) return 'cart';
  if (overlays.wishlist) return 'wishlist';
  if (pathname === '/' || pathname === '') return 'home';
  if (pathname.startsWith('/products')) return 'category';
  if (pathname.startsWith('/checkout')) return 'cart';
  if (pathname.startsWith('/profile')) return 'account';
  return null;
}

export function MobileBottomNav() {
  const t = useTranslations();
  const pathname = usePathname();
  const { totalItems, toggleCart, isCartOpen } = useCartStore();
  const { totalCount: wishlistCount } = useWishlistStore();
  const { setWishlistOpen, isWishlistOpen } = useUIStore();
  const setLoginOpen = useAuthStore((s) => s.setLoginOpen);
  const { data: session } = useSession();
  const mounted = useMounted();
  const total = mounted ? totalItems() : 0;
  const wishCount = mounted ? wishlistCount() : 0;

  const activeTab = resolveActiveTab(pathname, {
    cart: isCartOpen,
    wishlist: isWishlistOpen,
  });

  const navItems: NavItem[] = [
    { icon: Home, id: 'home', href: '/' },
    { icon: LayoutGrid, id: 'category', href: '/products' },
    { icon: ShoppingBag, id: 'cart', href: '/products', action: 'cart' },
    { icon: Heart, id: 'wishlist', href: '/profile', action: 'wishlist' },
    { icon: User, id: 'account', href: '/profile' },
  ];

  const labels: Record<string, string> = {
    home: t('homepage.mobileNav.home'),
    category: t('homepage.mobileNav.category'),
    cart: t('homepage.mobileNav.cart'),
    wishlist: t('homepage.mobileNav.wishlist'),
    account: t('homepage.mobileNav.account'),
  };

  const handleClick = (item: NavItem, e: React.MouseEvent) => {
    if (item.action === 'cart') {
      e.preventDefault();
      toggleCart();
    } else if (item.action === 'wishlist') {
      e.preventDefault();
      setWishlistOpen(true);
    } else if (item.id === 'account') {
      if (!session) {
        e.preventDefault();
        setLoginOpen(true);
      }
    }
  };

  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden fixed bottom-2.5 sm:bottom-4 inset-x-3 sm:inset-x-6 max-w-md mx-auto z-50 mb-[env(safe-area-inset-bottom,0px)]"
    >
      <div
        className={cn(
          'relative rounded-full px-2 py-1.5 overflow-hidden',
          // Premium Frosted Glass
          'bg-white/80 dark:bg-[#0B1120]/80',
          'supports-[backdrop-filter]:bg-white/70 dark:supports-[backdrop-filter]:bg-[#0B1120]/75',
          'backdrop-blur-2xl backdrop-saturate-150',
          // Borders & highlights
          'border border-white/60 dark:border-white/10',
          // Multi-layer elevated floating shadow with specular rim
          'shadow-[0_12px_36px_-6px_rgba(15,43,124,0.14),0_4px_16px_-2px_rgba(15,43,124,0.06),inset_0_1px_1px_0_rgba(255,255,255,0.95),inset_0_-1px_1px_0_rgba(15,43,124,0.04)]',
          'dark:shadow-[0_16px_40px_-6px_rgba(0,0,0,0.7),0_6px_20px_-2px_rgba(0,0,0,0.45),inset_0_1px_1px_0_rgba(255,255,255,0.18),inset_0_-1px_1px_0_rgba(0,0,0,0.35)]',
        )}
      >
        {/* Top edge ambient specular hairline */}
        <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white dark:via-white/25 to-transparent pointer-events-none" />

        {/* Subtle brand hue ambient glow on top */}
        <div className="absolute inset-x-14 top-0 h-px bg-gradient-to-r from-transparent via-ecommerce-red/40 to-transparent pointer-events-none" />

        <div className="relative flex items-center justify-around h-[62px]">
          {navItems.map((item) => {
            const isCart = item.id === 'cart';
            const isWishlist = item.id === 'wishlist';
            const badge = isCart ? total : isWishlist ? wishCount : 0;
            const isActive = activeTab === item.id;

            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={(e) => handleClick(item, e)}
                className={cn(
                  'relative flex flex-col items-center justify-center gap-1 flex-1 h-full py-1.5 px-1 rounded-full group transition-all duration-200 select-none active:scale-95',
                  isWishlist && 'hidden sm:flex',
                )}
              >
                {/* Active Capsule Pill Background */}
                {isActive && (
                  <motion.div
                    layoutId="mobile-nav-pill"
                    className="absolute inset-0.5 rounded-full bg-ecommerce-red/[0.09] dark:bg-ecommerce-red/[0.18] border border-ecommerce-red/15 dark:border-ecommerce-red/25 -z-0"
                    transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                  />
                )}

                <div className="relative z-10">
                  <motion.div
                    animate={{ scale: isActive ? 1.08 : 1 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                  >
                    <item.icon
                      size={20}
                      className={cn(
                        'transition-all duration-200',
                        isActive
                          ? 'text-ecommerce-red drop-shadow-[0_2px_10px_rgba(37,99,235,0.35)]'
                          : 'text-slate-600 dark:text-slate-400 group-hover:text-ecommerce-text-primary dark:group-hover:text-slate-200',
                      )}
                    />
                  </motion.div>
                  {badge > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -top-1.5 -end-2.5 min-w-[17px] h-[17px] flex items-center justify-center px-1 text-[10px] font-bold bg-ecommerce-red text-white rounded-full shadow-sm shadow-ecommerce-red/30 ring-2 ring-white dark:ring-[#0B1120]"
                    >
                      {badge > 99 ? '99+' : badge}
                    </motion.span>
                  )}
                </div>

                <span
                  className={cn(
                    'relative z-10 text-[10.5px] leading-tight transition-colors duration-200 tracking-tight truncate max-w-full px-0.5',
                    isActive
                      ? 'text-ecommerce-red font-bold'
                      : 'text-slate-600 dark:text-slate-400 font-medium group-hover:text-ecommerce-text-primary dark:group-hover:text-slate-200',
                  )}
                >
                  {labels[item.id]}
                </span>

                {/* Subtle active pip / dot indicator */}
                {isActive && (
                  <motion.div
                    layoutId="mobile-nav-dot"
                    className="absolute bottom-1 w-1 h-1 rounded-full bg-ecommerce-red shadow-[0_0_6px_var(--ecommerce-red)]"
                    transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                  />
                )}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
