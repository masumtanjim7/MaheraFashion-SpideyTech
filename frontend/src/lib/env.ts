const defaultSiteUrl =
  process.env.NODE_ENV === "production" ? "https://maherafashion.com" : "http://localhost:3000";

export const env = {
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1",
  siteName: process.env.NEXT_PUBLIC_SITE_NAME ?? "Mahera Fashion",
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || defaultSiteUrl).replace(/\/+$/, ""),
  cloudinaryCloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? "",
  metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim() ?? "",
} as const;
