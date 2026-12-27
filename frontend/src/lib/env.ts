const PRODUCTION_SITE_URL = "https://maherafashion.com";
const LOCAL_SITE_URL = "http://localhost:3000";

function isLocalhostUrl(url: string): boolean {
  return /^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?(\/|$)/i.test(url);
}

function resolveSiteUrl(): string {
  const isProd = process.env.NODE_ENV === "production" || process.env.VERCEL === "1";
  const raw = (process.env.NEXT_PUBLIC_SITE_URL ?? "").trim().replace(/\/+$/, "");

  if (raw) {
    const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    // Never allow localhost URLs to leak into production OpenGraph, canonical, or sitemap tags
    if (!isProd || !isLocalhostUrl(normalized)) {
      return normalized;
    }
  }

  return isProd ? PRODUCTION_SITE_URL : LOCAL_SITE_URL;
}

export const env = {
  apiUrl: (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1").replace(/\/+$/, ""),
  siteName: process.env.NEXT_PUBLIC_SITE_NAME ?? "Mahera Fashion",
  siteUrl: resolveSiteUrl(),
  cloudinaryCloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? "",
  metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim() ?? "",
} as const;
