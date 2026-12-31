'use client';

import {useShopSettings} from '@root/app/ShopSettingsProvider';
import { useState, useEffect, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import {
  LayoutDashboard,
  Package,
  Heart,
  MapPin,
  Settings,
  LogOut,
  Star,
  DollarSign,
  Loader2,
  ChevronRight,
  Wallet,
} from 'lucide-react';

import { Footer } from '../_components/ecommerce/footer';
import { CartDrawer } from '../_components/ecommerce/cart-drawer';
import { QuickViewModal } from '../_components/ecommerce/quick-view-modal';
import { BackToTop } from '../_components/ecommerce/back-to-top';
import { CompareBar } from '../_components/ecommerce/compare-bar';
import { CompareDrawer } from '../_components/ecommerce/compare-drawer';
import { FlyToCart } from '../_components/ecommerce/fly-to-cart';
import { MobileBottomNav } from '../_components/ecommerce/mobile-bottom-nav';
import { useWishlistStore } from '../_lib/store';
import { useAddToCart } from '../_hooks/use-cart-queries';
import { useRemoveFromWishlist } from '../_hooks/use-wishlist-queries';
import { useUnreadMessages } from '../_hooks/use-unread-messages';

import { Card, CardContent } from '../_components/ui/card';
import { Button } from '../_components/ui/button';
import { Badge } from '../_components/ui/badge';
import { Separator } from '../_components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '../_components/ui/avatar';
import ProfileService from '../_services/ProfileService';
import MyOrderService from '../_services/MyOrderService';
import AddressModel from '@root/app/dashboard/(ecommerce)/_types/Common/AddressModel';
import UserOrderStatisticsModel from '../_types/Order/UserOrderStatisticsModel';
import { Header } from '../_components/ecommerce/header';

import {
  TabId,
  ActivityItem,
  NAV_ITEMS,
  staggerContainer,
  staggerItem,
  mapNotificationEventToActivityType,
} from './_components/types';
import { showDistanceToNow } from '@root/utils/DateViewer';
import { DashboardTab } from './_components/dashboard-tab';
import { OrdersTab } from './_components/orders-tab';
import { WishlistTab } from './_components/wishlist-tab';
import { AddressesTab } from './_components/addresses-tab';
import { SettingsTab } from './_components/settings-tab';
import { MessagesTab } from './_components/messages-tab';
import { useCheckoutGateway } from '../checkout/gateway';
import { WalletTab } from './_components/wallet-tab';
import { GiftCardsTab } from './_components/gift-cards-tab';
import CONFIG from '@root/config';
import CurrencyViewer from '@root/utils/CurrencyViewer';

const pageVariants: any = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.2 } },
};


// ─── Profile Page Component ───────────────────────────────────────
export default function ProfilePage() {
  const {currencyType: shopCurrency} = useShopSettings();
  const t = useTranslations();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, status } = useSession();

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace('/login?callbackUrl=/profile');
    }
  }, [status, router]);

  // Apply the same rules to deep links, mobile tabs and desktop navigation.
  const { gateway } = useCheckoutGateway(session?.user?.accessToken);
  const walletEnabled = gateway.wallet.enabled;
  const cardsEnabled = walletEnabled && gateway.wallet.giftCardsEnabled;
  const visibleTabs = NAV_ITEMS.filter(({ id }) =>
    id === 'wallet' ? walletEnabled : id === 'giftCards' ? cardsEnabled : true);
  const tabFromUrl = searchParams.get('tab') as TabId | null;
  const activeTab: TabId =
    tabFromUrl && visibleTabs.some(item => item.id === tabFromUrl) ? tabFromUrl : 'dashboard';

  const setActiveTab = useCallback(
    (tab: TabId) => {
      router.replace(`/profile?tab=${tab}`, { scroll: false });
    },
    [router],
  );

  // Password
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');

  // Notifications
  const [notifs, setNotifs] = useState({
    orderUpdates: true,
    promotions: true,
    newsletter: false,
    push: false,
  });

  // Addresses
  const [addresses, setAddresses] = useState<AddressModel[]>([]);
  const [addressDialogOpen, setAddressDialogOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<AddressModel | null>(null);
  const [addrForm, setAddrForm] = useState<AddressModel | null>(null);
  const [addressesLoading, setAddressesLoading] = useState(false);
  const [addressSaving, setAddressSaving] = useState(false);
  const [addressDeleting, setAddressDeleting] = useState<number | null>(null);
  const [addressSettingDefault, setAddressSettingDefault] = useState<number | null>(null);

  // Order statistics
  const [statistics, setStatistics] = useState<UserOrderStatisticsModel | null>(null);
  const [statisticsLoading, setStatisticsLoading] = useState(false);

  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [activitiesLoading, setActivitiesLoading] = useState(false);

  // Stores
  const wishlistItems = useWishlistStore((s) => s.items);

  const wishlistCount = wishlistItems.length;
  const { unreadCount } = useUnreadMessages();
  const addToCart = useAddToCart();
  const removeFromWishlist = useRemoveFromWishlist();

  const [walletUnit,setWalletUnit] = useState<number>();
  const [walletBalance, setWalletBalance] = useState<number | null>(null);
  const [walletReserved, setWalletReserved] = useState(0);
  const [activeGiftCardCount, setActiveGiftCardCount] = useState(0);

  useEffect(() => {
    const jwt = session?.user?.accessToken;
    if (!jwt || !walletEnabled) {
      setWalletBalance(null);
      setWalletReserved(0);
      setActiveGiftCardCount(0);
      return;
    }
    let cancelled = false;
    const service = new MyOrderService(jwt);
    Promise.all([
      service.getStoreCreditBalance(),
      cardsEnabled ? service.getMyActiveGiftCardCount() : null,
    ]).then(([balanceRes, giftRes]) => {
      if (cancelled) return;
      if (balanceRes.succeeded && balanceRes.data) {
        setWalletUnit(balanceRes.data.currencyType);
        setWalletBalance(balanceRes.data.availableBalance ?? 0);
        setWalletReserved(balanceRes.data.reservedBalance ?? 0);
      } else {
        setWalletBalance(null);
        setWalletReserved(0);
      }
      if (giftRes?.succeeded && typeof giftRes.data === 'number') {
        setActiveGiftCardCount(giftRes.data);
      } else {
        setActiveGiftCardCount(0);
      }
    }).catch(() => {
      if (!cancelled) {
        setWalletBalance(null);
        setWalletReserved(0);
        setActiveGiftCardCount(0);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [session?.user?.accessToken, activeTab, shopCurrency, walletEnabled, cardsEnabled]);

  const fetchAddresses = async () => {
    if (!session?.user?.accessToken) return;
    setAddressesLoading(true);
    try {
      const service = new ProfileService(session.user.accessToken);
      const res = await service.getUserAddresses();
      if (res.succeeded && res.data) setAddresses(res.data);
    } finally {
      setAddressesLoading(false);
    }
  };

  const fetchStatistics = async () => {
    if (!session?.accessToken) return;
    setStatisticsLoading(true);
    try {
      const service = new MyOrderService(session.accessToken);
      const res = await service.getMyStatistics();
      if (res.succeeded && res.data) {
        setStatistics(res.data);
      } else {
        setStatistics(null);
      }
    } catch {
      setStatistics(null);
    } finally {
      setStatisticsLoading(false);
    }
  };

  const fetchActivities = async () => {
    if (!session?.accessToken) return;
    setActivitiesLoading(true);
    try {
      const service = new ProfileService(session.accessToken);
      const res = await service.getMyNotificationActivities(20);
      const locale =
        session.user?.defaultLanguage ?? CONFIG.DEFAULT_LANGUAGE;
      if (res.succeeded && res.data) {
        setActivities(
          res.data.map((item) => ({
            id: String(item.id),
            type: mapNotificationEventToActivityType(item.eventType),
            message: item.message || item.title,
            time: showDistanceToNow(locale, new Date(item.createdOnUtc)),
          })),
        );
      } else {
        setActivities([]);
      }
    } catch {
      setActivities([]);
    } finally {
      setActivitiesLoading(false);
    }
  };

  useEffect(() => {
    if (status === 'authenticated' && session?.accessToken && !session.error) {
      fetchAddresses();
      fetchStatistics();
      fetchActivities();
    }
  }, [status, session]);

  if (
    status === 'loading' ||
    status === 'unauthenticated' ||
    !session?.accessToken ||
    session.error
  ) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-ecommerce-red animate-spin" />
      </div>
    );
  }

  const user = session?.user;
  const userName = user?.name || 'User';
  const userEmail = user?.email || '';
  const userAvatar = CONFIG.AVATAR_BASEPATH + user?.avatar || '';

  // ─── Handlers ─────────────────────────────────────────────────
  const handleUpdatePassword = () => {
    if (!currentPw || !newPw || !confirmPw) return;
    if (newPw !== confirmPw) {
      toast.error(t('homepage.profile.passwordMismatch'));
      return;
    }
    setCurrentPw('');
    setNewPw('');
    setConfirmPw('');
    toast.success(t('homepage.profile.passwordUpdated'));
  };

  const openAddAddress = () => {
    setEditingAddress(null);
    setAddrForm({
      id: 0,
      userId: 0,
      title: '',
      address1: '',
      city: '',
      stateProvinceName: '',
      stateProvinceId: 0,
      zipPostalCode: '',
      countryName: '',
      countryId: 0,
      county: '',
      phoneNumber: '',
      geoLocation: '',
      isDefault: false,
      createdOnUtc: new Date()
    });
    setAddressDialogOpen(true);
  };

  const openEditAddress = (addr: AddressModel) => {
    setEditingAddress(addr);
    setAddrForm({ ...addr });
    setAddressDialogOpen(true);
  };

  const handleSaveAddress = async () => {
    if (!session?.user?.accessToken || !addrForm) return;
    setAddressSaving(true);
    try {
      const service = new ProfileService(session.user.accessToken);
      const payload: AddressModel = {
        ...addrForm,
        id: editingAddress?.id ?? 0,
        userId: 0,
      };
      const res = editingAddress
        ? await service.updateAddress(payload)
        : await service.addAddress(payload);
      if (res.succeeded && res.data) {
        setAddressDialogOpen(false);
        toast.success(
          editingAddress
            ? t('homepage.profile.addressUpdated')
            : t('homepage.profile.addressAdded'),
        );
        fetchAddresses();
      } else {
        toast.error(res.message ?? t('homepage.profile.addressNotSaved'));
      }
    } catch {
      toast.error(t('homepage.profile.addressNotSaved'));
    } finally {
      setAddressSaving(false);
    }
  };

  const handleDeleteAddress = async (id: number) => {
    if (!session?.user?.accessToken) return;
    setAddressDeleting(id);
    try {
      const service = new ProfileService(session.user.accessToken);
      const res = await service.deleteAddress(id);
      if (res.succeeded) {
        setAddresses((prev) => prev.filter((a) => a.id !== id));
        fetchAddresses();
        toast.success(t('homepage.profile.addressDeleted'));
      } else {
        toast.error(res.message ?? t('homepage.profile.addressNotDeleted'));
      }
    } catch {
      toast.error(t('homepage.profile.addressNotDeleted'));
    } finally {
      setAddressDeleting(null);
    }
  };

  const handleSetDefault = async (id: number) => {
    if (!session?.user?.accessToken) return;
    setAddressSettingDefault(id);
    try {
      const service = new ProfileService(session.user.accessToken);
      const res = await service.setAsDefaultAddress(id);
      if (res.succeeded) {
        if (res.data == true) {
          toast.success(t('homepage.profile.setAsDefaultSuccess'));
          fetchAddresses();
        } else if (res.data == false) toast.error(t('homepage.profile.addressNotSetAsDefault'));
      } else {
        toast.error(res.message ?? t('homepage.profile.addressNotSetAsDefault'));
      }
    } catch {
      toast.error(t('homepage.profile.addressNotSetAsDefault'));
    } finally {
      setAddressSettingDefault(null);
    }
  };

  const handleWishlistAddToCart = (item: typeof wishlistItems[0]) => {
    addToCart.mutate({
      id: item.id,
      name: item.name,
      variant: item.variant,
      image: item.image,
      categories: item.categories,
      manufacturers: item.manufacturers,
    });
    toast.success(t('homepage.cart.itemAdded', { name: item.name }));
  };

  // ─── Stat Cards Data ──────────────────────────────────────────
  const stats = [
    {
      icon: Package,
      label: t('homepage.profile.statsTotalOrders'),
      value: statisticsLoading ? '…' : String(statistics?.ordersCount ?? 0),
      color: 'text-ecommerce-red',
      bg: 'bg-ecommerce-red/10',
    },
    {
      icon: DollarSign,
      label: t('homepage.profile.statsTotalSpent'),
      value: statisticsLoading
        ? '…'
        : CurrencyViewer(statistics?.ordersTotalAmount ?? 0, shopCurrency),
      color: 'text-ecommerce-emerald',
      bg: 'bg-ecommerce-emerald/10',
    },
    {
      icon: Heart,
      label: t('homepage.profile.statsWishlistItems'),
      value: String(wishlistCount),
      color: 'text-ecommerce-rose',
      bg: 'bg-ecommerce-rose/10',
    },
    {
      icon: Star,
      label: t('homepage.profile.statsReviews'),
      value: statisticsLoading ? '…' : String(statistics?.reviewsCount ?? 0),
      color: 'text-ecommerce-amber',
      bg: 'bg-ecommerce-amber/10',
    },
  ];

  return (
    <>
      <Header />
      <div className="min-h-screen flex flex-col pb-20 lg:pb-0">
        {/* Header */}
        <header className="sticky top-0 z-40 bg-white/80 dark:bg-ecommerce-surface/80 backdrop-blur-xl border-b border-ecommerce-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/" className="text-ecommerce-text-secondary hover:text-ecommerce-text-primary transition-colors">
                <ChevronRight className="w-5 h-5 rtl:rotate-180" />
              </Link>
              <h1 className="text-lg font-bold text-ecommerce-text-primary">{t('homepage.profile.title')}</h1>
            </div>
            <div className="md:flex items-center gap-2">
              <button
                type='button'
                onClick={() => signOut()}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-ecommerce-text-secondary hover:bg-red-50 dark:hover:bg-red-500/10 hover:text-red-500 transition-all duration-200 w-full"
              >
                <LogOut className="w-4.5 h-4.5" onClick={() => signOut()} />
                {t('homepage.profile.logout')}
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6">
          {/* Mobile Tab Navigation */}
          <nav className="md:hidden mb-6 overflow-x-auto -mx-4 px-4 scrollbar-hide" aria-label="Profile tabs">
            <div className="flex gap-1 bg-ecommerce-surface rounded-xl p-1 min-w-max">
              {visibleTabs.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    type='button'
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`relative flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200 whitespace-nowrap ${isActive
                      ? 'bg-white dark:bg-ecommerce-surface-hover text-ecommerce-red shadow-sm'
                      : 'text-ecommerce-text-secondary hover:text-ecommerce-text-primary'
                      }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {t(item.labelKey)}
                    {item.id === 'messages' && unreadCount > 0 && (
                      <Badge className="ms-0.5 bg-ecommerce-red text-white text-[9px] px-1 py-0 h-4 min-w-4 flex items-center justify-center">
                        {unreadCount > 99 ? '99+' : unreadCount}
                      </Badge>
                    )}
                    {item.id === 'giftCards' && activeGiftCardCount > 0 && (
                      <Badge className="ms-0.5 bg-ecommerce-red text-white text-[9px] px-1 py-0 h-4 min-w-4 flex items-center justify-center">
                        {activeGiftCardCount > 99 ? '99+' : activeGiftCardCount}
                      </Badge>
                    )}
                  </button>
                );
              })}
            </div>
          </nav>

          <div className="flex gap-6">
            {/* Desktop Sidebar */}
            <aside className="hidden md:block w-72 shrink-0">
              <div className="sticky top-24">
                {/* User Card */}
                <Card className="bg-ecommerce-surface border-ecommerce-border overflow-hidden mb-4">
                  <div className="h-20 bg-gradient-to-r from-ecommerce-red to-ecommerce-rose" />
                  <div className="px-5 -mt-8">
                    <Avatar className="w-16 h-16 border-4 border-ecommerce-surface shadow-lg">
                      {userAvatar && <AvatarImage src={userAvatar} alt={userName} />}
                      <AvatarFallback className="bg-ecommerce-red/10 text-ecommerce-red font-bold text-lg">
                        {userName.split(' ').map((n: any) => n[0]).join('').slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <h3 className="mt-3 font-bold text-ecommerce-text-primary">{userName}</h3>
                    <p className="text-sm text-ecommerce-text-muted mt-0.5">{userEmail}</p>
                    {walletEnabled && walletBalance != null && (
                      <button
                        type="button"
                        onClick={() => setActiveTab('wallet')}
                        className="mt-3 w-full text-start group">
                        <div className="flex items-baseline justify-between gap-1 border-t border-ecommerce-border pt-3">
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ecommerce-text-muted group-hover:text-ecommerce-red transition-colors">
                            <Wallet className="w-4 h-4 shrink-0" />
                            {t('homepage.profile.walletBalanceLabel')}
                          </span>
                          <span className="text-lg font-bold text-ecommerce-text-primary tabular-nums group-hover:text-ecommerce-red transition-colors">
                            {CurrencyViewer(walletBalance, walletUnit ?? shopCurrency)}
                          </span>
                        </div>
                        {walletReserved > 0 && (
                          <p className="mt-1 text-end text-[12px] text-ecommerce-text-muted">
                            {t('homepage.profile.walletReservedLabel', {
                              amount: CurrencyViewer(
                                walletReserved,
                                walletUnit ?? shopCurrency,
                              ),
                            })}
                          </p>
                        )}
                      </button>
                    )}
                  </div>
                </Card>

                {/* Nav */}
                <Card className="bg-ecommerce-surface border-ecommerce-border p-2">
                  <nav className="flex flex-col gap-1">
                    {visibleTabs.map((item) => {
                      const Icon = item.icon;
                      const isActive = activeTab === item.id;
                      return (
                        <button
                          type='button'
                          key={item.id}
                          onClick={() => setActiveTab(item.id)}
                          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${isActive
                            ? 'bg-ecommerce-red/10 text-ecommerce-red'
                            : 'text-ecommerce-text-secondary hover:bg-ecommerce-surface-hover hover:text-ecommerce-text-primary'
                            }`}
                        >
                          <Icon className="w-4.5 h-4.5" />
                          {t(item.labelKey)}
                          {item.id === 'wishlist' && wishlistCount > 0 && (
                            <Badge className="ms-auto bg-ecommerce-red text-white text-[10px] px-1.5 py-0 h-5 min-w-5 flex items-center justify-center">
                              {wishlistCount}
                            </Badge>
                          )}
                          {item.id === 'messages' && unreadCount > 0 && (
                            <Badge className="ms-auto bg-ecommerce-red text-white text-[10px] px-1.5 py-0 h-5 min-w-5 flex items-center justify-center">
                              {unreadCount > 99 ? '99+' : unreadCount}
                            </Badge>
                          )}
                          {item.id === 'giftCards' && activeGiftCardCount > 0 && (
                            <Badge className="ms-auto bg-ecommerce-red text-white text-[10px] px-1.5 py-0 h-5 min-w-5 flex items-center justify-center">
                              {activeGiftCardCount > 99 ? '99+' : activeGiftCardCount}
                            </Badge>
                          )}
                        </button>
                      );
                    })}
                  </nav>
                  <Separator className="my-2 bg-ecommerce-border" />
                  <button
                    type='button'
                    onClick={() => signOut()}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-ecommerce-text-secondary hover:bg-red-50 dark:hover:bg-red-500/10 hover:text-red-500 transition-all duration-200 w-full"
                  >
                    <LogOut className="w-4.5 h-4.5" onClick={() => signOut()} />
                    {t('homepage.profile.logout')}
                  </button>
                </Card>
              </div>
            </aside>

            {/* Content Area */}
            <div className="flex-1 min-w-0">
              <AnimatePresence mode="wait">
                {activeTab === 'dashboard' && (
                  <motion.div key="dashboard" variants={pageVariants} initial="initial" animate="animate" exit="exit">
                    <DashboardTab
                      userName={userName}
                      userEmail={userEmail}
                      userAvatar={userAvatar}
                      stats={stats}
                      activities={activities}
                      activitiesLoading={activitiesLoading}
                      setActiveTab={setActiveTab}
                    />
                  </motion.div>
                )}
                {activeTab === 'orders' && (
                  <motion.div key="orders" variants={pageVariants} initial="initial" animate="animate" exit="exit">
                    <OrdersTab />
                  </motion.div>
                )}
                {activeTab === 'wishlist' && (
                  <motion.div key="wishlist" variants={pageVariants} initial="initial" animate="animate" exit="exit">
                    <WishlistTab
                      items={wishlistItems}
                      onAddToCart={handleWishlistAddToCart}
                      onRemove={(variantId) => removeFromWishlist.mutate({ variantId })}
                    />
                  </motion.div>
                )}
                {activeTab === 'addresses' && (
                  <motion.div key="addresses" variants={pageVariants} initial="initial" animate="animate" exit="exit">
                    <AddressesTab
                      addresses={addresses}
                      onAdd={openAddAddress}
                      onEdit={openEditAddress}
                      onDelete={handleDeleteAddress}
                      onSetDefault={handleSetDefault}
                      dialogOpen={addressDialogOpen}
                      setDialogOpen={setAddressDialogOpen}
                      editingAddress={editingAddress}
                      addrForm={addrForm}
                      setAddrForm={setAddrForm}
                      onSave={handleSaveAddress}
                      loading={addressesLoading}
                      saving={addressSaving}
                      deletingId={addressDeleting}
                      settingDefaultId={addressSettingDefault}
                    />
                  </motion.div>
                )}
                {activeTab === 'messages' && (
                  <motion.div key="messages" variants={pageVariants} initial="initial" animate="animate" exit="exit">
                    <MessagesTab />
                  </motion.div>
                )}
                {activeTab === 'wallet' && (
                  <motion.div key="wallet" variants={pageVariants} initial="initial" animate="animate" exit="exit">
                    <WalletTab />
                  </motion.div>
                )}
                {activeTab === 'giftCards' && (
                  <motion.div key="giftCards" variants={pageVariants} initial="initial" animate="animate" exit="exit">
                    <GiftCardsTab />
                  </motion.div>
                )}
                {activeTab === 'settings' && (
                  <motion.div key="settings" variants={pageVariants} initial="initial" animate="animate" exit="exit">
                    <SettingsTab />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </main>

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
