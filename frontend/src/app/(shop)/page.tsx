import { Suspense } from "react";
import type { Metadata } from "next";
import Hero from "@/components/home/Hero";
import Features from "@/components/home/Features";
import PromoBanner from "@/components/home/PromoBanner";
import CategoryGrid, { CategoryGridSkeleton } from "@/components/home/CategoryGrid";
import ProductGrid, { ProductGridSkeleton } from "@/components/home/ProductGrid";
import SectionHeading from "@/components/shared/SectionHeading";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  return (
    <>
      <Suspense fallback={<div className="h-[520px] animate-pulse bg-cream" />}>
        <Hero />
      </Suspense>

      <div className="mx-auto max-w-7xl space-y-12 px-4 pt-10 sm:space-y-20 sm:px-6 sm:pt-16">
        <section>
          <SectionHeading eyebrow="Browse" title="Shop by Category" href="/products" />
          <Suspense fallback={<CategoryGridSkeleton />}>
            <CategoryGrid />
          </Suspense>
        </section>

        <section>
          <SectionHeading eyebrow="Just Landed" title="New Arrivals" href="/products?sort=newest" />
          <Suspense fallback={<ProductGridSkeleton />}>
            <ProductGrid query={{ sort: "newest", limit: 8 }} />
          </Suspense>
        </section>

        <section>
          <SectionHeading eyebrow="Handpicked" title="Featured Collection" href="/products?featured=true" />
          <Suspense fallback={<ProductGridSkeleton />}>
            <ProductGrid query={{ featured: true, limit: 8 }} />
          </Suspense>
        </section>

        <Suspense fallback={<div className="h-64 animate-pulse rounded-3xl bg-brand-100" />}>
          <PromoBanner />
        </Suspense>

        <section>
          <SectionHeading eyebrow="Trending" title="Best Sellers" href="/products?sort=popular" />
          <Suspense fallback={<ProductGridSkeleton />}>
            <ProductGrid query={{ sort: "popular", limit: 8 }} />
          </Suspense>
        </section>

        <Features />
      </div>
    </>
  );
}
