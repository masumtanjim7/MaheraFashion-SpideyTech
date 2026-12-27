import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { getProducts } from "@/services/product.service";
import { getCategories } from "@/services/category.service";
import type { ProductSort } from "@/types";
import ProductCard from "@/components/shared/ProductCard";
import ProductFilters from "@/components/shop/ProductFilters";
import ErrorNotice from "@/components/shared/ErrorNotice";
import { ProductGridSkeleton } from "@/components/home/ProductGrid";

import { env } from "@/lib/env";

export const metadata: Metadata = {
  title: "Shop All Products",
  description:
    "Browse Mahera Fashion's complete collection of Bangladeshi Three Piece, Sarees, Kurtis, Abayas, and Bridal wear with nationwide Cash on Delivery.",
  alternates: {
    canonical: "/products",
  },
  openGraph: {
    type: "website",
    siteName: "Mahera Fashion",
    url: `${env.siteUrl}/products`,
    title: "Shop All Products | Mahera Fashion",
    description:
      "Browse Three Piece, Sarees, Kurtis, Abayas, and Bridal wear delivered across all 64 districts of Bangladesh.",
    images: [{ url: `${env.siteUrl}/og-image.jpg`, width: 1200, height: 630, alt: "Mahera Fashion Collection" }],
  },
};

interface SearchParams {
  category?: string;
  search?: string;
  featured?: string;
  sort?: string;
  page?: string;
}

async function CatalogContent({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const category = sp.category || "";
  const search = sp.search || "";
  const featured = sp.featured === "true";
  const sort = (sp.sort as ProductSort) || "newest";
  const page = Math.max(1, Number(sp.page) || 1);

  let categories = [];
  let products = [];
  let pagination = { page: 1, limit: 12, total: 0, pages: 0 };

  try {
    const [catRes, prodRes] = await Promise.all([
      getCategories(),
      getProducts({
        category: category || undefined,
        search: search || undefined,
        featured: featured || undefined,
        sort,
        page,
        limit: 12,
      }),
    ]);
    categories = catRes.data;
    products = prodRes.data;
    pagination = prodRes.pagination;
  } catch {
    return <ErrorNotice message="Unable to load products right now. Please try again shortly." />;
  }

  const activeCatName = categories.find((c) => c.slug === category)?.name;

  const pageHref = (p: number) => {
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (search) params.set("search", search);
    if (featured) params.set("featured", "true");
    if (sort !== "newest") params.set("sort", sort);
    if (p > 1) params.set("page", String(p));
    const q = params.toString();
    return `/products${q ? `?${q}` : ""}`;
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-500">Mahera Fashion</p>
        <h1 className="mt-1 font-serif text-4xl font-semibold text-brand-700">
          {activeCatName ? activeCatName : featured ? "Featured Collection" : "All Products"}
        </h1>
        <p className="mt-1 text-sm text-foreground/60">
          Showing {products.length} of {pagination.total} products
        </p>
      </div>

      <ProductFilters
        categories={categories}
        activeCategory={category}
        activeSort={sort}
        initialSearch={search}
        featuredOnly={featured}
      />

      {products.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-x-4 sm:gap-y-8 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-brand-100 bg-white p-12 text-center">
          <p className="font-serif text-2xl text-brand-700">No products found</p>
          <p className="mt-2 text-sm text-foreground/60">Try adjusting your filters or searching with a different keyword.</p>
          <Link
            href="/products"
            className="mt-5 inline-block rounded-full bg-brand-700 px-6 py-2.5 text-xs font-semibold text-white hover:bg-brand-600"
          >
            Reset Filters
          </Link>
        </div>
      )}

      {pagination.pages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
            <Link
              key={p}
              href={pageHref(p)}
              className={`grid h-9 w-9 place-items-center rounded-full text-xs font-semibold transition ${
                p === pagination.page
                  ? "bg-brand-700 text-white"
                  : "border border-brand-200 bg-white text-brand-700 hover:bg-brand-50"
              }`}
            >
              {p}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ProductsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-10">
      <Suspense fallback={<ProductGridSkeleton count={12} />}>
        <CatalogContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
