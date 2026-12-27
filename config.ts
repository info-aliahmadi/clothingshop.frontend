import CurrencyTypes from "./app/types/enums/CurrencyTypes";
import LanguageType from "./app/types/enums/LanguageType";
import MeasureType from "./app/types/enums/MeasureType";
import PaymentMethod from "./app/types/enums/PaymentMethod";
import ThemeType from "./app/types/enums/ThemeType";

// ==============================|| THEME CONFIG  ||============================== //
const CONFIG = {
  APP_VERSION: '3.1',
  /** Brand name (Latin) — single source of truth; mirrored in Hydra.Kernel/DefaultSetting.cs */
  APP_NAME: 'ClothShop',
  APP_NAME_FA: 'کلات‌شاپ',
  APP_NAME_AR: 'كلوت شوب',
  /** Locale → brand name. Use appNameForLocale() from @(home)/_lib/brand instead of indexing directly. */
  APP_NAME_BY_LOCALE: { fa: 'کلات‌شاپ', en: 'ClothShop', ar: 'كلوت شوب' } as Record<string, string>,
  /** Lowercase slug for localStorage/sessionStorage keys and generated identifiers. */
  APP_SLUG: 'clothingshop',
  APP_HEADER: 'کلات‌شاپ',
  DEFAULT_PATH: '/',
  APP_DESCRIPTION: 'استایل مورد علاقه‌تان را با بهترین کیفیت و قیمت پیدا کنید',
  APP_KEYWORDS: [
    'لباس',
    'پوشاک',
    'خرید لباس',
    'مانتو',
    'تی‌شرت',
    'clothingshop',
    'clothing',
  ],
  POPULAR_TERMS: ['مانتو', 'شلوار', 'تی‌شرت', 'پیراهن', 'کت‌وشلوار', 'شومیز'],
  MINIDRAWER: true,
  CONTAINER: true,
  DEFAULT_THEME: ThemeType.Light,
  DASHBOARD_THEME_MODE_STORAGE_NAME: 'clothingshopThemeMode',
  PRESET_COLOR: 'default',
  DOMAIN: process.env.NEXT_PUBLIC_FRONT_URL,
  // Matches app/internal/auth. NEXTAUTH_URL supplies the deployment-specific origin and this path.
  AUTH_BASE_PATH: '/internal/auth',
  API_BASEPATH: process.env.NEXT_PUBLIC_API_BASE_URL, // application api basepath
  API_BASEPATH_INTERNAL: process.env.INTERNAL_API_URL, // application api basepath
  UNKNOWN_IMAGE_BASEPATH: `${process.env.NEXT_PUBLIC_FRONT_URL}/images/unknown.png`,
  UNKNOWN_USER_BASEPATH: `${process.env.NEXT_PUBLIC_FRONT_URL}/images/users/anonymous.png`,
  AVATAR_BASEPATH: `${process.env.NEXT_PUBLIC_API_BASE_URL}/avatar/`,
  PRODUCT_BASEPATH: `${process.env.NEXT_PUBLIC_API_BASE_URL}/productimage/`,
  CATEGORY_BASEPATH: `${process.env.NEXT_PUBLIC_API_BASE_URL}/categoryimage/`,
  IMAGES_EXTENSIONS: ['.jpg', '.jpeg', '.tiff', '.tif', '.gif', '.bmp', '.png'],
  VIDEOS_EXTENSIONS: ['.mp4', '.h264', '.wmv', '.wav', '.avi', '.flv', '.mov', '.mkv', '.webm', '.ogg'],
  LOGOUT_API_PATH: `${process.env.NEXT_PUBLIC_API_BASE_URL}/Auth/SignOut`,
  FRONT_PATH: process.env.NEXT_PUBLIC_FRONT_URL,
  DASHBOARD_PATH: `${process.env.NEXT_PUBLIC_FRONT_URL}/dashboard/`,
  LOGIN_PATH: `${process.env.NEXT_PUBLIC_FRONT_URL}/login`,
  /** Show phone + SMS OTP login tab. Keep false until an SMS plan is available. */
  ENABLE_PHONE_LOGIN: false,
  /** Show Google sign-in. Requires GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET and backend Authentication:Google:ClientId. */
  ENABLE_GOOGLE_LOGIN: true,
  ADMIN_ROLES: ['ADMIN', 'SUPERADMIN'],
  AUTHENTICATION_DEFAULT_STORAGE: 'localStorage', //'cookie',
  AUTHENTICATION_STORAGE_NAME: 'clothingshopAuthenticationStorage',
  AUTHORIZATION_STORAGE_NAME: 'clothingshopAuthorizationStorage',
  LANGUAGE_STORAGE_NAME: 'locale',
  DEFAULT_LANGUAGE: LanguageType.Persian,
  DEFAULT_CURRENCY: CurrencyTypes.Toman,
  DEFAULT_MEASURETYPE: MeasureType.Number,
  DEFAULT_PHONECOUNTRY: '+98',
  DEFAULT_PAYMENT_METHODS: [PaymentMethod.CreditCard, PaymentMethod.CashOnDelivery],
  DATE_STYLE: "short", // "full" | "long" | "medium" | "short",
  TIME_STYLE: 'short', // "full" | "long" | "medium" | "short"
  LTR_FONTS_EDITOR: '"Poppins", Arial, tohoma',
  RTL_FONTS_EDITOR: '"Iran Sans", Arial, tohoma',
  PRODUCTS_PER_PAGE: 12,
  /**
   * Storefront product card grid columns by breakpoint.
   * Used by products page.
   * Allowed values: 1–6. Omit a key to skip that breakpoint.
   */
  PRODUCT_GRID_COLUMNS: {
    base: 1,
    sm: 2,
    lg: 3,
  } as const,
  /**
   * Storefront product card grid columns by breakpoint for home page.
   * Used by FeaturedProducts, ProductGrid, etc.
   */
  HOME_PRODUCT_GRID_COLUMNS: {
    base: 1,
    sm: 2,
    md: 3,
    lg: 4,
  } as const,
  /** List/view mode columns (products page + ProductGrid). */
  PRODUCT_LIST_COLUMNS: {
    base: 1,
    lg: 2,
  } as const,
  SHIPPING_COST: 250_000, // fixed shipping when (subtotal − discount) is below threshold
  FREE_SHIPPING_THRESHOLD: 2_000_000, // free shipping when (subtotal − discount) reaches this (matches backend)
  /** Gift card face-value limits (Toman) — must match Hydra.Kernel.DefaultSetting */
  GIFT_CARD_MIN_AMOUNT: 50_000,
  GIFT_CARD_MAX_AMOUNT: 50_000_000,
  GIFT_CARD_PRESETS: [250_000, 500_000, 1_000_000, 2_000_000, 5_000_000, 10_000_000] as const,
  /**
   * Gift wrap (Toman) — must match Hydra.Kernel.DefaultSetting.
   * Charge is off for now (free); set GIFT_WRAP_CHARGE_ENABLED true later to apply amount.
   */
  GIFT_WRAP_AMOUNT: 10_000,
  GIFT_WRAP_CHARGE_ENABLED: true,
  /** Wallet top-up presets (Toman) — same range as gift cards */
  CREDIT_TOPUP_MIN_AMOUNT: 50_000,
  CREDIT_TOPUP_MAX_AMOUNT: 50_000_000,
  CREDIT_TOPUP_PRESETS: [250_000, 500_000, 1_000_000, 2_000_000, 5_000_000, 10_000_000] as const,
  /** Cash withdrawal limits (Toman) — must match Hydra.Kernel.DefaultSetting */
  CREDIT_WITHDRAWAL_MIN_AMOUNT: 50_000,
  CREDIT_WITHDRAWAL_MAX_AMOUNT: 50_000_000,
  /** sessionStorage key set before Zarinpal redirect for gift-card purchases */
  PENDING_PAYMENT_KIND_KEY: 'clothingshopPendingPaymentKind',
  CONTACT_PHONE_NUMBER: '09009092257',
  CONTACT_PHONE_NUMBER2: '09009092253',
  CONTACT_EMAIL: 'info@kidytoy.com', // TODO: swap to new domain mailbox when live
  CONTACT_LINK: 'https://support.kidytoy.com', // TODO: swap when new domain is live
  CONTACT_ADDRESS: 'تهران، خواجه نظام الملک، خیابان اجاره دار',
  /** Optional Telegram @username; falls back to phone chat link when empty */
  CONTACT_TELEGRAM_USERNAME: '',
  /** Bale account name (https://ble.ir/<name>); Bale icon is hidden when empty */
  CONTACT_BALE_USERNAME: 'clothingshop',
  /** Footer socials — leave empty to hide */
  FACEBOOK_LINK: '',
  TWITTER_LINK: '',
  INSTAGRAM_LINK: 'https://www.instagram.com/clothingshop',
  YOUTUBE_LINK: '',
  /** Public Telegram channel (https://t.me/<name>) */
  TELEGRAM_CHANNEL_LINK: 'https://t.me/09009092257',
  /** Public Bale channel (https://ble.ir/<name>) */
  BALE_CHANNEL_LINK: 'https://ble.ir/09009092253',
};



export const drawerWidth = 260;

export const drawerMinimizeWidth = 60;

/** Theme breakpoint key for temporary drawer + full-width AppBar (must match theme values). */
export const dashboardCompactBreakpoint = 'md' as const;

/** localStorage key for desktop drawer open preference */
export const DRAWER_OPEN_STORAGE_KEY = 'drawer_open_state';

export const twitterColor = '#1DA1F2';
export const facebookColor = '#3b5998';
export const linkedInColor = '#0e76a8';

export default CONFIG;
