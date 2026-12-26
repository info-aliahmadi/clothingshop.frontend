'use client';

import {useCallback} from 'react';
import {motion} from 'framer-motion';
import {KeyRound} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@(home)/_components/ui/dialog';
import {useAuthStore} from '@(home)/_lib/store';
import {useLocale, useTranslations} from 'next-intl';
import {resolveLocale} from '@root/utils/resolver';
import {Locale} from '@root/locales/Language';
import ForgotPasswordForm from './forgot-password-form';

/**
 * Dialog wrapper kept for login-popup flow; form UI matches the full page.
 */
export default function ForgotPasswordPopup() {
  const isForgotPasswordOpen = useAuthStore((s) => s.isForgotPasswordOpen);
  const setForgotPasswordOpen = useAuthStore((s) => s.setForgotPasswordOpen);
  const setLoginOpen = useAuthStore((s) => s.setLoginOpen);

  const locale = useLocale() as Locale;
  const isRTL = resolveLocale(locale).direction === 'rtl';
  const t = useTranslations('homepage.auth.forgotPassword');

  const handleClose = useCallback(
    (open: boolean) => {
      setForgotPasswordOpen(open);
    },
    [setForgotPasswordOpen],
  );

  const handleGoToLogin = useCallback(() => {
    setForgotPasswordOpen(false);
    setLoginOpen(true);
  }, [setForgotPasswordOpen, setLoginOpen]);

  return (
    <Dialog open={isForgotPasswordOpen} onOpenChange={handleClose}>
      <DialogContent
        className={`sm:max-w-md ${isRTL ? 'rtl' : 'ltr'}`}
        dir={isRTL ? 'rtl' : 'ltr'}
      >
        <motion.div
          initial={{opacity: 0, y: 20}}
          animate={{opacity: 1, y: 0}}
          transition={{duration: 0.35, ease: 'easeOut'}}
        >
          <div className="flex flex-col items-center mb-6">
            <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center mb-4">
              <KeyRound className="w-7 h-7 text-primary-foreground" />
            </div>
            <DialogHeader className="text-center">
              <DialogTitle className="text-xl font-bold text-ecommerce-text-primary text-center">
                {t('title')}
              </DialogTitle>
              <DialogDescription className="text-ecommerce-text-muted text-center mt-1">
                {t('subtitle')}
              </DialogDescription>
            </DialogHeader>
          </div>

          <ForgotPasswordForm
            idPrefix="popup-forgot"
            onBackToLogin={handleGoToLogin}
          />

          <p className="text-center text-sm text-ecommerce-text-muted mt-5">
            {t('rememberPassword')}{' '}
            <button
              type="button"
              onClick={handleGoToLogin}
              className="text-primary font-semibold hover:underline underline-offset-2 transition-colors"
            >
              {t('loginLink')}
            </button>
          </p>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
}
