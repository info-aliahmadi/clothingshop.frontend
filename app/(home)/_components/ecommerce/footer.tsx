'use client';

import {useShopSettings} from '@root/app/ShopSettingsProvider';

import {useShipping} from '@(home)/checkout/use-shipping';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Facebook, Twitter, Instagram, Youtube, MapPin, Phone, Mail, CreditCard, Truck, Shield, RotateCcw, Send, ArrowUp, Heart, Zap, Tag, Package } from 'lucide-react';
import { useState, type ComponentType } from 'react';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import HomePageService from '../../_services/HomePageService';
import {isValidEmail, normalizeEmail} from '../../_lib/utils';
import {INPUT_LIMITS} from '../../_lib/input-limits';
import CONFIG from '@root/config';
import Enamad from './Enamad';
import BrandLogo from './brand-logo';
import {
  MessagingLinks,
  TelegramIcon,
  BaleIcon,
} from '@(home)/_components/shared/messaging-icons';

const FOOTER_LINK_KEYS = ['shop', 'support', 'company'] as const;

function useFooterLinks() {
  return useQuery({
    queryKey: ['footerLinks'],
    queryFn: async () => {
      const service = new HomePageService();
      const results = await Promise.all(
        FOOTER_LINK_KEYS.map((key) => service.getLinksBySectionKey(key))
      );

      const footerLinks: Record<string, { label: string; href: string }[]> = {};

      results.forEach((result, index) => {
        const key = FOOTER_LINK_KEYS[index];
        if (result.succeeded && result.data && result.data.length > 0) {
          footerLinks[key] = result.data
            .sort((a, b) => a.order - b.order)
            .map((link) => ({
              label: link.title,
              href: link.url,
            }));
        }
      });

      return footerLinks;
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function Footer() {
  const shipping = useShipping();
  const t = useTranslations();
  const shop = useShopSettings();
  const [email, setEmail] = useState('');

  const { data: footerLinks } = useFooterLinks();

  const handleMiniSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedEmail = normalizeEmail(email);
    if (!normalizedEmail) return;
    if (!isValidEmail(normalizedEmail)) {
      toast.error(t('homepage.newsletter.invalidEmail'));
      return;
    }
    try {
      const service = new HomePageService();
      const result = await service.subscribe({ email: normalizedEmail });
      if (result.succeeded) {
        setEmail('');
        toast.success(t('homepage.newsletter.success'));
      } else {
        toast.error(result.message || t('homepage.newsletter.error'));
      }
    } catch {
      toast.error(t('homepage.newsletter.error'));
    }
  };

  type SocialIcon = ComponentType<{ size?: number; className?: string }>;
  const socialLinks: Array<{
    icon: SocialIcon;
    href: string;
    label: string;
    color: string;
  }> = [];
  if (CONFIG.TELEGRAM_CHANNEL_LINK) {
    socialLinks.push({
      icon: TelegramIcon,
      href: CONFIG.TELEGRAM_CHANNEL_LINK,
      label: t('homepage.contact.telegram'),
      color: '#2AABEE',
    });
  }
  if (CONFIG.BALE_CHANNEL_LINK) {
    socialLinks.push({
      icon: BaleIcon,
      href: CONFIG.BALE_CHANNEL_LINK,
      label: t('homepage.contact.bale'),
      color: '#00B894',
    });
  }
  if (CONFIG.INSTAGRAM_LINK) {
    socialLinks.push({
      icon: Instagram,
      href: CONFIG.INSTAGRAM_LINK,
      label: 'Instagram',
      color: '#e44840',
    });
  }
  if (CONFIG.YOUTUBE_LINK) {
    socialLinks.push({
      icon: Youtube,
      href: CONFIG.YOUTUBE_LINK,
      label: 'YouTube',
      color: '#ff0000',
    });
  }
  // Facebook / Twitter kept in config but hidden when links are empty
  if (CONFIG.FACEBOOK_LINK) {
    socialLinks.push({
      icon: Facebook,
      href: CONFIG.FACEBOOK_LINK,
      label: 'Facebook',
      color: '#3b5998',
    });
  }
  if (CONFIG.TWITTER_LINK) {
    socialLinks.push({
      icon: Twitter,
      href: CONFIG.TWITTER_LINK,
      label: 'Twitter',
      color: '#1DA1F2',
    });
  }
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-ecommerce-text-primary text-white dark:bg-[#0A0C14] relative">
      {/* Gradient top border */}
      <div className="h-1 bg-gradient-to-r from-ecommerce-red via-ecommerce-purple to-ecommerce-teal" />

      {/* Payment & Trust */}
      <div className="border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { icon: CreditCard, title: t('homepage.footer.securePayments'), desc: t('homepage.footer.sslEncryptedCheckout') },
              {
                icon: Truck, title: shipping.title,
                desc: shipping.description
              },
              { icon: RotateCcw, title: t('homepage.footer.easyReturnsFooter'), desc: t('homepage.footer.returnGuarantee') },
            ].map((item) => (
              <div key={item.title} className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/[0.03] border border-white/[0.05] hover:bg-white/[0.06] transition-colors">
                <item.icon size={20} className="text-ecommerce-amber shrink-0" />
                <div>
                  <p className="text-sm font-semibold">{item.title}</p>
                  <p className="text-sm text-white/50">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Brand Column */}
          <div className="col-span-2 md:col-span-4 lg:col-span-2">
            <BrandLogo
              variant="dark"
              className="mb-4 gap-3"
              markClassName="h-11 w-11"
              wordmarkClassName="text-[30px]"
            />
            <p className="text-sm text-white/60 leading-relaxed max-w-sm mb-6">
              {t('homepage.footer.tagline')}
            </p>

            {/* Mini Newsletter Form */}
            <form onSubmit={handleMiniSubscribe} className="flex gap-2 mb-6 max-w-sm">
              <div className="relative flex-1">
                <Mail size={16} className="absolute start-3 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  type="email"
                  placeholder={t('homepage.footer.newsletterPlaceholder')}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  maxLength={INPUT_LIMITS.subscribeEmail}
                  className="w-full h-10 ps-9 pe-3 rounded-xl bg-white/[0.06] border border-white/10 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-ecommerce-red/40 focus:bg-white/[0.08] transition-all"
                />
              </div>
              <button
                type="submit"
                className="h-10 px-4 rounded-xl bg-ecommerce-red hover:bg-ecommerce-red/90 text-white flex items-center gap-1.5 text-sm font-medium transition-all hover:scale-105 active:scale-95 shrink-0"
              >
                <Send size={16} />
              </button>
            </form>

            {/* Categories Quick Links */}
            <div className="mb-6">
              <Enamad />
            </div>

            {/* Contact Info */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5 text-sm text-white/50 group">
                <a href={"tel:+" + CONFIG.CONTACT_PHONE_NUMBER} className="flex items-center gap-2.5 hover:text-white/80 transition-colors">
                  <div className="w-8 h-8 rounded-lg bg-white/[0.05] flex items-center justify-center group-hover:bg-white/10 transition-colors">
                    <Phone size={12} />
                  </div>
                  <span className="ltr-input">{CONFIG.CONTACT_PHONE_NUMBER}</span>
                </a>
                <MessagingLinks
                  phone={CONFIG.CONTACT_PHONE_NUMBER}
                  telegramUsername={CONFIG.CONTACT_TELEGRAM_USERNAME}
                  baleUsername={CONFIG.CONTACT_BALE_USERNAME}
                  variant="dark"
                  size={18}
                  whatsappLabel={t('homepage.contact.whatsapp')}
                  telegramLabel={t('homepage.contact.telegram')}
                  baleLabel={t('homepage.contact.bale')}
                />
              </div>
              <div className="flex items-center gap-2.5 text-sm text-white/50 group">
                <a href={"tel:+" + CONFIG.CONTACT_PHONE_NUMBER2} className="flex items-center gap-2.5 hover:text-white/80 transition-colors">
                  <div className="w-8 h-8 rounded-lg bg-white/[0.05] flex items-center justify-center group-hover:bg-white/10 transition-colors">
                    <Phone size={12} />
                  </div>
                  <span className="ltr-input">{CONFIG.CONTACT_PHONE_NUMBER2}</span>
                </a>
                <MessagingLinks
                  phone={CONFIG.CONTACT_PHONE_NUMBER2}
                  telegramUsername={CONFIG.CONTACT_TELEGRAM_USERNAME}
                  baleUsername={CONFIG.CONTACT_BALE_USERNAME}
                  variant="dark"
                  size={18}
                  whatsappLabel={t('homepage.contact.whatsapp')}
                  telegramLabel={t('homepage.contact.telegram')}
                  baleLabel={t('homepage.contact.bale')}
                />
              </div>

              <a href={`mailto:${CONFIG.CONTACT_EMAIL}`} className="flex items-center gap-2.5 text-sm text-white/50 hover:text-white/80 transition-colors group">
                <div className="w-8 h-8 rounded-lg bg-white/[0.05] flex items-center justify-center group-hover:bg-white/10 transition-colors">
                  <Mail size={12} />
                </div>
                <span className="ltr-input">{CONFIG.CONTACT_EMAIL}</span>
              </a>
              <div className="flex items-center gap-2.5 text-sm text-white/50">
                <div className="w-8 h-8 rounded-lg bg-white/[0.05] flex items-center justify-center">
                  <MapPin size={12} />
                </div>

                {CONFIG.CONTACT_ADDRESS}
              </div>
            </div>
          </div>

          {/* Shop Links */}
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-white/40 mb-4 flex items-center gap-2">{t('homepage.footer.shop')}<span className="w-1.5 h-1.5 rounded-full bg-ecommerce-red" /></p>
            <ul className="space-y-2.5">
              {footerLinks?.shop?.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm text-white/60 hover:text-ecommerce-red hover:translate-x-0.5 transition-all duration-200 inline-block">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support Links */}
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-white/40 mb-4 flex items-center gap-2">{t('homepage.footer.support')}<span className="w-1.5 h-1.5 rounded-full bg-ecommerce-red" /></p>
            <ul className="space-y-2.5">
              {footerLinks?.support?.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm text-white/60 hover:text-ecommerce-red hover:translate-x-0.5 transition-all duration-200 inline-block">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-white/40 mb-4 flex items-center gap-2">{t('homepage.footer.company')}<span className="w-1.5 h-1.5 rounded-full bg-ecommerce-red" /></p>
            <ul className="space-y-2.5">
              {footerLinks?.company?.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm text-white/60 hover:text-ecommerce-red hover:translate-x-0.5 transition-all duration-200 inline-block">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <p className="text-xs text-white/40 ltr-direction">
                {shop?.name ? '© ' + new Date().getFullYear() + ' ' + shop.name : t('homepage.footer.copyright')}
              </p>
              <button
                type='button'
                onClick={scrollToTop}
                className="flex items-center gap-1 text-xs text-white/30 hover:text-white/60 transition-colors"
              >
                <ArrowUp size={12} />
                {t('homepage.footer.backToTop')}
              </button>
            </div>

            {/* Social Links */}
            <div className="flex items-center gap-2">
              {socialLinks.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    title={social.label}
                    style={{ backgroundColor: social.color }}
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white transition-all duration-200 hover:scale-110 hover:-translate-y-0.5 border border-white/[0.04]"
                  >
                    <Icon size={18} className="text-white" />
                  </a>
                );
              })}
            </div>

            {/* Payment Methods */}
            <div className="flex items-center gap-2">
              {['زرین پال', 'شاپرک', 'بانک ملت'].map((method) => (
                <span
                  key={method}
                  className="px-2.5 py-1 text-xs font-medium text-white/40 bg-white/[0.04] rounded-lg border border-white/[0.04]"
                >
                  {method}
                </span>
              ))}
            </div>
          </div>
          {/* Made with love */}
          <div className="text-center mt-3">
            <p className="text-xs text-white/20 flex items-center justify-center gap-1 ">
              توسعه با 
             <Heart size={12} className="text-ecommerce-red/50" /> 
             توسط <a target='_blank' href="https://github.com/info-aliahmadi/Ecommerce.Next" className="text-ecommerce-red/50 hover:underline">Hydra Ecommerce</a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
