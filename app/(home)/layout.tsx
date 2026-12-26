import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "./_components/theme-provider";
import { QueryProvider } from "./_components/query-provider";
import { SessionProvider } from "./_components/session-provider";
import { Toaster } from "./_components/ui/sonner";
import CONFIG from "@root/config";
import { CartDrawer } from "./_components/ecommerce/cart-drawer";
import { QuickViewModal } from "./_components/ecommerce/quick-view-modal";
import { BackToTop } from "./_components/ecommerce/back-to-top";
import { MobileBottomNav } from "./_components/ecommerce/mobile-bottom-nav";
import { FlyToCart } from "./_components/ecommerce/fly-to-cart";
import { CompareBar } from "./_components/ecommerce/compare-bar";
import { CompareDrawer } from "./_components/ecommerce/compare-drawer";
import { CookieBanner } from "./_components/ecommerce/cookie-banner";
import { LiveChatWidget } from "./_components/ecommerce/live-chat-widget";
import LoginPopup from "./_components/pages/login-popup";
import RegisterPopup from "./_components/pages/register-popup";
import { NavigationProgress } from "@root/app/_components/navigation-progress";
import { StorefrontUiScale } from "./_components/storefront-ui-scale";
import { resolveThemeMode } from "@root/utils/resolver";
import {
  defaultOgImage,
  siteDescription,
  siteOrigin,
} from "./_lib/seo";
import { OrganizationJsonLd } from "./_components/seo/organization-json-ld";

const description = siteDescription();
const ogImage = defaultOgImage();

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin()),
  title: {
    default: `${CONFIG.APP_HEADER} | ${description}`,
    template: `%s | ${CONFIG.APP_HEADER}`,
  },
  description,
  keywords: CONFIG.APP_KEYWORDS,
  openGraph: {
    title: CONFIG.APP_HEADER,
    description,
    type: "website",
    locale: "fa_IR",
    siteName: CONFIG.APP_HEADER,
    url: siteOrigin(),
    images: [{ url: ogImage }],
  },
  twitter: {
    card: "summary_large_image",
    title: CONFIG.APP_HEADER,
    description,
    images: [ogImage],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  function SharedOverlays() {
    return (
      <>
        <CartDrawer />
        <QuickViewModal />
        <BackToTop />
        <MobileBottomNav />
        <FlyToCart />
        <CompareBar />
        <CompareDrawer />
        {/* <CookieBanner /> */}
        <LiveChatWidget />
        <LoginPopup />
        <RegisterPopup />
      </>
    );
  }
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme={resolveThemeMode(CONFIG.DEFAULT_THEME)}
      enableSystem={false}
      disableTransitionOnChange={false}
    >
      <QueryProvider>
        <SessionProvider>
          <StorefrontUiScale />
          <OrganizationJsonLd />
          <NavigationProgress />
          <div className="storefront-ui mt-auto">
            {children}
          </div>
          <Toaster position="top-center" />
          <SharedOverlays />
        </SessionProvider>
      </QueryProvider>
    </ThemeProvider>
  );
}