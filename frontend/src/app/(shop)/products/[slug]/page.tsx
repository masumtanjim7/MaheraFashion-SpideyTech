import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductBySlug, getProducts } from "@/services/product.service";
import type { Product } from "@/types";
import { env } from "@/lib/env";
import { formatPrice } from "@/lib/format";
import ProductDetailClient from "@/components/shop/ProductDetailClient";
import ProductCard from "@/components/shared/ProductCard";
import SectionHeading from "@/components/shared/SectionHeading";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const product = (await getProductBySlug(slug)).data;
    const activePrice = formatPrice(product.discountPrice ?? product.price);
    const title = `${product.name} — ${activePrice}`;
    const description =
      product.description?.slice(0, 155) || `${product.name} available at Mahera Fashion for ${activePrice}.`;
    const image = product.images[0]?.url || `${env.siteUrl}/og-image.jpg`;
    const canonicalPath = `/products/${encodeURIComponent(product.slug)}`;
    const productUrl = `${env.siteUrl}${canonicalPath}`;

    return {
      title,
      description,
      alternates: {
        canonical: canonicalPath,
      },
      openGraph: {
        type: "website",
        url: productUrl,
        siteName: "Mahera Fashion",
        title: `${title} | Mahera Fashion`,
        description,
        images: [
          {
            url: image,
            secureUrl: image,
            width: 1200,
            height: 1600,
            alt: product.name,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title: `${title} | Mahera Fashion`,
        description,
        images: [image],
      },
    };
  } catch {
    return {
      title: "Product Details",
    };
  }
}

async function ProductContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  let product;
  try {
    product = (await getProductBySlug(slug)).data;
  } catch {
    notFound();
  }

  let related: Product[] = [];
  try {
    const res = await getProducts({ category: product.category?.slug, limit: 5 });
    related = res.data.filter((p) => p._id !== product._id).slice(0, 4);
  } catch {
    related = [];
  }

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images.map((i) => i.url),
    sku: product.sku || product._id,
    brand: {
      "@type": "Brand",
      name: product.brand || "Mahera Fashion",
    },
    offers: {
      "@type": "Offer",
      url: `${env.siteUrl}/products/${encodeURIComponent(product.slug)}`,
      priceCurrency: "BDT",
      price: product.discountPrice ?? product.price,
      availability:
        product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
    },
    ...(product.ratings?.count > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.ratings.average,
            reviewCount: product.ratings.count,
          },
        }
      : {}),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: env.siteUrl },
      { "@type": "ListItem", position: 2, name: "Products", item: `${env.siteUrl}/products` },
      ...(product.category
        ? [
            {
              "@type": "ListItem",
              position: 3,
              name: product.category.name,
              item: `${env.siteUrl}/products?category=${encodeURIComponent(product.category.slug)}`,
            },
            {
              "@type": "ListItem",
              position: 4,
              name: product.name,
              item: `${env.siteUrl}/products/${encodeURIComponent(product.slug)}`,
            },
          ]
        : [
            {
              "@type": "ListItem",
              position: 3,
              name: product.name,
              item: `${env.siteUrl}/products/${encodeURIComponent(product.slug)}`,
            },
          ]),
    ],
  };

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-6 sm:space-y-16 sm:px-6 sm:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <nav className="flex min-w-0 items-center gap-1.5 overflow-hidden text-xs text-foreground/60 sm:gap-2">
        <Link href="/" className="shrink-0 hover:text-brand-600">Home</Link>
        <span className="shrink-0">/</span>
        <Link href="/products" className="shrink-0 hover:text-brand-600">Products</Link>
        {product.category && (
          <>
            <span className="shrink-0">/</span>
            <Link href={`/products?category=${product.category.slug}`} className="shrink-0 hover:text-brand-600">
              {product.category.name}
            </Link>
          </>
        )}
        <span className="shrink-0">/</span>
        <span className="min-w-0 truncate text-brand-700">{product.name}</span>
      </nav>

      <ProductDetailClient product={product} />

      {related.length > 0 && (
        <section>
          <SectionHeading
            eyebrow="You may also like"
            title="Related Products"
            href={product.category ? `/products?category=${product.category.slug}` : "/products"}
          />
          <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-x-4 sm:gap-y-8 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-2">
            <div className="aspect-[3/4] animate-pulse rounded-2xl bg-brand-100" />
            <div className="space-y-4">
              <div className="h-8 w-2/3 animate-pulse rounded bg-brand-100" />
              <div className="h-10 w-1/3 animate-pulse rounded bg-brand-100" />
              <div className="h-24 animate-pulse rounded bg-brand-100" />
            </div>
          </div>
        </div>
      }
    >
      <ProductContent params={params} />
    </Suspense>
  );
}
