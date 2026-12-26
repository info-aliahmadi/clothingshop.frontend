'use client';

import {useEffect, useState, useSyncExternalStore} from 'react';
import {AnimatePresence, motion} from 'framer-motion';
import {MessageSquare, X} from 'lucide-react';
import {useSession} from 'next-auth/react';
import {useTranslations} from 'next-intl';

import {Badge} from '../ui/badge';
import {useUnreadMessages} from '../../_hooks/use-unread-messages';
import {useAuthStore, useCompareStore} from '../../_lib/store';
import {SupportChatPanel} from './support-chat-panel';
import {cn} from '../../_lib/utils';

function useMounted() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

export function LiveChatWidget() {
  const t = useTranslations('homepage.contact');
  const {data: session, status} = useSession();
  const setLoginOpen = useAuthStore((s) => s.setLoginOpen);
  const compareCount = useCompareStore((s) => s.items.length);
  const {unreadCount} = useUnreadMessages();
  const mounted = useMounted();
  const [open, setOpen] = useState(false);
  const badgeCount = mounted ? unreadCount : 0;
  const compareActive = compareCount > 0;

  // Close panel when logging out
  useEffect(() => {
    if (status === 'unauthenticated') {
      setOpen(false);
    }
  }, [status]);

  const handleFabClick = () => {
    if (status !== 'authenticated' || !session?.user?.accessToken) {
      setLoginOpen(true);
      return;
    }
    setOpen((v) => !v);
  };

  return (
    <div
      className={cn(
        'fixed start-4 lg:start-6 z-50 flex flex-col items-start gap-3 pointer-events-none transition-[bottom] duration-300',
        compareActive
          ? 'bottom-[calc(4.5rem+5.25rem+env(safe-area-inset-bottom,0px))] lg:bottom-6'
          : 'bottom-20 lg:bottom-6',
      )}
    >
      <AnimatePresence>
        {open && status === 'authenticated' && (
          <motion.div
            initial={{opacity: 0, y: 16, scale: 0.96}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: 12, scale: 0.96}}
            transition={{duration: 0.2}}
            className="pointer-events-auto w-[min(100vw-2rem,380px)] h-[min(70vh,560px)] shadow-2xl shadow-black/15 dark:shadow-black/40"
          >
            <SupportChatPanel
              active={open}
              compact
              idPrefix="live-chat"
              className="h-full border-ecommerce-border/80"
              headerExtra={
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="p-1.5 rounded-lg text-ecommerce-text-muted hover:text-ecommerce-text-primary hover:bg-ecommerce-surface-hover transition-colors shrink-0"
                  aria-label={t('liveChatClose')}
                >
                  <X className="w-4 h-4" />
                </button>
              }
            />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={handleFabClick}
        whileHover={{scale: 1.05}}
        whileTap={{scale: 0.95}}
        className="pointer-events-auto relative w-14 h-14 rounded-full bg-ecommerce-red text-white shadow-lg shadow-ecommerce-red/30 flex items-center justify-center hover:bg-ecommerce-red/90 transition-colors"
        aria-label={open ? t('liveChatClose') : t('liveChatOpen')}
        aria-expanded={open}
      >
        <AnimatePresence mode="wait" initial={false}>
          {open ? (
            <motion.span
              key="close"
              initial={{rotate: -90, opacity: 0}}
              animate={{rotate: 0, opacity: 1}}
              exit={{rotate: 90, opacity: 0}}
              transition={{duration: 0.15}}
            >
              <X className="w-6 h-6" />
            </motion.span>
          ) : (
            <motion.span
              key="open"
              initial={{rotate: 90, opacity: 0}}
              animate={{rotate: 0, opacity: 1}}
              exit={{rotate: -90, opacity: 0}}
              transition={{duration: 0.15}}
            >
              <MessageSquare className="w-6 h-6" />
            </motion.span>
          )}
        </AnimatePresence>

        {!open && badgeCount > 0 && (
          <motion.div
            initial={{scale: 0}}
            animate={{scale: 1}}
            className="absolute -top-0.5 -end-0.5"
          >
            <Badge className="h-5 min-w-5 px-1 flex items-center justify-center text-[10px] font-bold bg-white text-ecommerce-red border-0 shadow-sm">
              {badgeCount > 99 ? '99+' : badgeCount}
            </Badge>
          </motion.div>
        )}
      </motion.button>
    </div>
  );
}
