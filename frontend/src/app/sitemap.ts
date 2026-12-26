import type { MetadataRoute } from "next";
import { env } from "@/lib/env";
import type { ApiResponse, Category, PaginatedResponse, Product } from "@/types";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = env.siteUrl;
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${baseUrl}/products`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/track-order`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/shipping`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/returns`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/faq`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  let productRoutes: MetadataRoute.Sitemap = [];
  let categoryRoutes: MetadataRoute.Sitemap = [];

  try {
    const [prodRes, catRes] = await Promise.all([
      fetch(`${env.apiUrl}/products?limit=100`, { cache: "no-store" }),
      fetch(`${env.apiUrl}/categories`, { cache: "no-store" }),
    ]);

    if (prodRes.ok) {
      const json = (await prodRes.json()) as PaginatedResponse<Product>;
      productRoutes = (json.data || []).map((p) => ({
        url: `${baseUrl}/products/${encodeURIComponent(p.slug)}`,
        lastModified: p.createdAt ? new Date(p.createdAt) : now,
        changeFrequency: "weekly",
        priority: 0.85,
      }));
    }

    if (catRes.ok) {
      const json = (await catRes.json()) as ApiResponse<Category[]>;
      categoryRoutes = (json.data || []).map((c) => ({
        url: `${baseUrl}/products?category=${encodeURIComponent(c.slug)}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.8,
      }));
    }
  } catch {
    // Gracefully return static sitemap if backend is unreachable during build
  }

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
