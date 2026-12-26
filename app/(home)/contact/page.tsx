'use client';

import {useEffect, useState} from 'react';
import Link from 'next/link';
import {useTranslations} from 'next-intl';
import {motion} from 'framer-motion';
import {
  Mail,
  MapPin,
  Phone,
  MessageSquare,
  ShieldCheck,
  Clock,
} from 'lucide-react';
import {useSession} from 'next-auth/react';

import {Header} from '@(home)/_components/ecommerce/header';
import {Footer} from '@(home)/_components/ecommerce/footer';
import {CartDrawer} from '@(home)/_components/ecommerce/cart-drawer';
import {QuickViewModal} from '@(home)/_components/ecommerce/quick-view-modal';
import {BackToTop} from '@(home)/_components/ecommerce/back-to-top';
import {MobileBottomNav} from '@(home)/_components/ecommerce/mobile-bottom-nav';
import {CompareBar} from '@(home)/_components/ecommerce/compare-bar';
import {CompareDrawer} from '@(home)/_components/ecommerce/compare-drawer';
import {FlyToCart} from '@(home)/_components/ecommerce/fly-to-cart';
import {Card, CardContent, CardHeader, CardTitle, CardDescription} from '@(home)/_components/ui/card';
import {Button} from '@(home)/_components/ui/button';
import CONFIG from '@root/config';
import {MessagingLinks} from '@(home)/_components/shared/messaging-icons';
import {VisitorContactForm} from './_components/visitor-contact-form';

export default function ContactPage() {
  const t = useTranslations('homepage.contact');
  const {status} = useSession();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const contactItems = [
    {
      icon: Phone,
      label: t('phone'),
      value: CONFIG.CONTACT_PHONE_NUMBER,
      href: `tel:${CONFIG.CONTACT_PHONE_NUMBER}`,
      showMessaging: true as const,
    },
    {
      icon: Phone,
      label: t('phone'),
      value: CONFIG.CONTACT_PHONE_NUMBER2,
      href: `tel:${CONFIG.CONTACT_PHONE_NUMBER2}`,
      showMessaging: true as const,
    },
    {
      icon: Mail,
      label: t('emailLabel'),
      value: CONFIG.CONTACT_EMAIL,
      href: `mailto:${CONFIG.CONTACT_EMAIL}`,
    },
    {
      icon: MapPin,
      label: t('address'),
      value: CONFIG.CONTACT_ADDRESS,
      href: undefined,
    },
  ];

  return (
    <>
      <Header />
      <div className="min-h-screen flex flex-col pb-20 lg:pb-0">
        <section className="relative overflow-hidden py-12 sm:py-16">
          <div className="absolute inset-0 bg-gradient-to-b from-ecommerce-red/[0.04] via-transparent to-transparent pointer-events-none" />
          <div className="absolute top-0 right-1/4 w-72 h-72 bg-ecommerce-amber/[0.06] rounded-full blur-3xl pointer-events-none" />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{opacity: 0, y: 12}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.4}}
              className="text-center mb-10 sm:mb-12"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-ecommerce-red/10 text-ecommerce-red text-xs font-semibold uppercase tracking-widest mb-3">
                <MessageSquare size={12} />
                {t('badge')}
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-ecommerce-text-primary tracking-tight">
                {t('title')}
              </h1>
              <p className="text-sm text-ecommerce-text-muted mt-3 max-w-lg mx-auto">
                {t('subtitle')}
              </p>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 lg:gap-8">
              <motion.div
                initial={{opacity: 0, y: 16}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.4, delay: 0.05}}
                className="lg:col-span-3"
              >
                <Card className="bg-white dark:bg-ecommerce-surface border-ecommerce-border rounded-2xl">
                  <CardHeader>
                    <CardTitle className="text-lg">{t('formTitle')}</CardTitle>
                    <CardDescription>{t('formDescription')}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <VisitorContactForm />
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{opacity: 0, y: 16}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.4, delay: 0.1}}
                className="lg:col-span-2 space-y-4"
              >
                <Card className="bg-white dark:bg-ecommerce-surface border-ecommerce-border rounded-2xl">
                  <CardHeader>
                    <CardTitle className="text-base">{t('infoTitle')}</CardTitle>
                    <CardDescription>{t('infoDescription')}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {contactItems.map((item) => {
                      const Icon = item.icon;
                      const showMessaging = 'showMessaging' in item && item.showMessaging;
                      const body = (
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-xl bg-ecommerce-red/10 flex items-center justify-center shrink-0">
                            <Icon className="w-4 h-4 text-ecommerce-red" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-medium text-ecommerce-text-muted">{item.label}</p>
                            <div className="flex items-center gap-2 flex-wrap mt-0.5">
                              {item.href ? (
                                <a
                                  href={item.href}
                                  className="text-sm font-semibold text-ecommerce-text-primary break-words hover:opacity-80 transition-opacity"
                                  dir="ltr">
                                  {item.value}
                                </a>
                              ) : (
                                <p className="text-sm font-semibold text-ecommerce-text-primary break-words">
                                  {item.value}
                                </p>
                              )}
                              {showMessaging && (
                                <MessagingLinks
                                  phone={item.value}
                                  telegramUsername={CONFIG.CONTACT_TELEGRAM_USERNAME}
                                  baleUsername={CONFIG.CONTACT_BALE_USERNAME}
                                  whatsappLabel={t('whatsapp')}
                                  telegramLabel={t('telegram')}
                                  baleLabel={t('bale')}
                                  size={20}
                                />
                              )}
                            </div>
                          </div>
                        </div>
                      );
                      return <div key={`${item.label}-${item.value}`}>{body}</div>;
                    })}
                  </CardContent>
                </Card>

                <Card className="bg-white dark:bg-ecommerce-surface border-ecommerce-border rounded-2xl">
                  <CardContent className="pt-6 space-y-3">
                    <div className="flex items-center gap-2 text-sm text-ecommerce-text-secondary">
                      <Clock className="w-4 h-4 text-ecommerce-emerald" />
                      {t('responseTime')}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-ecommerce-text-secondary">
                      <ShieldCheck className="w-4 h-4 text-ecommerce-emerald" />
                      {t('privacyNote')}
                    </div>
                  </CardContent>
                </Card>

                {mounted && status === 'authenticated' && (
                  <Card className="bg-ecommerce-red/5 border-ecommerce-red/20 rounded-2xl">
                    <CardContent className="pt-6 space-y-3">
                      <p className="text-sm font-semibold text-ecommerce-text-primary">
                        {t('ticketCtaTitle')}
                      </p>
                      <p className="text-xs text-ecommerce-text-muted">
                        {t('ticketCtaDescription')}
                      </p>
                      <Button asChild className="w-full rounded-xl bg-ecommerce-red hover:bg-ecommerce-red/90 text-white">
                        <Link href="/profile?tab=messages">{t('ticketCtaButton')}</Link>
                      </Button>
                    </CardContent>
                  </Card>
                )}

                {mounted && status !== 'authenticated' && (
                  <Card className="bg-ecommerce-surface-hover border-ecommerce-border rounded-2xl">
                    <CardContent className="pt-6 space-y-3">
                      <p className="text-sm font-semibold text-ecommerce-text-primary">
                        {t('loginCtaTitle')}
                      </p>
                      <p className="text-xs text-ecommerce-text-muted">
                        {t('loginCtaDescription')}
                      </p>
                      <Button asChild variant="outline" className="w-full rounded-xl">
                        <Link href="/login?callbackUrl=/profile?tab=messages">
                          {t('loginCtaButton')}
                        </Link>
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </motion.div>
            </div>
          </div>
        </section>

        <CartDrawer />
        <QuickViewModal />
        <BackToTop />
        <MobileBottomNav />
        <FlyToCart />
        <CompareBar />
        <CompareDrawer />
      </div>
      <Footer />
    </>
  );
}
