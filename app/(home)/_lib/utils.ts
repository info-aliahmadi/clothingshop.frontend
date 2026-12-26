import FileUploadModel from "@root/app/dashboard/(filestorage)/_types/FileUploadModel"
import CONFIG from "@root/config"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Strip spaces and RTL/invisible marks that often get pasted in fa/ar locales. */
export function normalizeEmail(email: string): string {
  return email
    .replace(/[\u200B-\u200D\u200E\u200F\uFEFF\u202A-\u202E]/g, '')
    .trim();
}

export function isValidEmail(email: string): boolean {
  const normalized = normalizeEmail(email);
  if (!normalized) return false;
  // Practical RFC-inspired check (local@domain.tld); allows + and multi-level domains
  return /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/.test(
    normalized,
  );
}

export function GetImage(imagePreview?: FileUploadModel | undefined | null, thumbnail: boolean | undefined = false): string {
  const path = thumbnail ? imagePreview?.thumbnailFullPath || imagePreview?.fullPath : imagePreview?.fullPath || imagePreview?.thumbnailFullPath;
  return path
    ? `${CONFIG.API_BASEPATH}${path}`
    : CONFIG.UNKNOWN_IMAGE_BASEPATH;
}

/** Build absolute product gallery URLs without double-prefixing. */
export function resolveProductImageUrls(
  imagePaths?: string[] | null,
  imagePreview?: FileUploadModel | null,
): string[] {
  const paths = (imagePaths ?? []).filter(Boolean);
  if (paths.length > 0) {
    return paths.map((path) => {
      if (/^https?:\/\//i.test(path) || path.startsWith(CONFIG.API_BASEPATH || '')) {
        return path;
      }
      return `${CONFIG.API_BASEPATH}/${path.replace(/^\//, '')}`;
    });
  }
  return [GetImage(imagePreview)];
}
export function GetFile(fileUpload?: FileUploadModel | undefined | null): string {
  const path = fileUpload?.fullPath;
  return path
    ? `${CONFIG.API_BASEPATH}${path}`
    : CONFIG.UNKNOWN_IMAGE_BASEPATH;
}
export async function getCustomerIp(): Promise<string> {
  const cached = typeof window !== 'undefined' ? localStorage.getItem('customerIp') : null;
  if (cached) return cached;
  try {
    const res = await fetch('https://api.ipify.org?format=json');
    const data = await res.json();
    if (data.ip) {
      localStorage.setItem('customerIp', data.ip);
      return data.ip;
    }
  } catch { }
  return '';
}

export function getThumbnailName(filename: string) {
  if (!filename) return "";

  const lastDotIndex = filename.lastIndexOf(".");

  // If there is no dot, or the dot is the first character (e.g., hidden files like ".env")
  if (lastDotIndex <= 0) {
    return `${filename}-Thumb.jpg`;
  }

  // Extract the base name without the extension
  const baseName = filename.substring(0, lastDotIndex);

  return `${baseName}-Thumb.jpg`;
}

/** Storefront product detail path; prefers slug, falls back to numeric id (legacy redirect). */
export function productPath(product: {
  id: number;
  slug?: string | null;
}): string {
  if (product.slug) {
    return `/products/${encodeURIComponent(product.slug)}`;
  }
  return `/products/${product.id}`;
}