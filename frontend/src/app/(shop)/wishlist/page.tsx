"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useWishlist } from "@/store/wishlist";
import { useAuth } from "@/store/auth";
import { getMyWishlistApi } from "@/services/auth.service";
import { api } from "@/lib/api";
import type { PaginatedResponse, Product } from "@/types";
import ProductCard from "@/components/shared/ProductCard";
import { HeartIcon } from "@/components/ui/Icons";

export default function WishlistPage() {
  const { user } = useAuth();
  const { ids } = useWishlist();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        if (user) {
          const res = await getMyWishlistApi();
          if (active) setProducts(res.data);
        } else if (ids.length > 0) {
          const res = await api<PaginatedResponse<Product>>(
            `/products?ids=${encodeURIComponent(ids.join(","))}&limit=50`
          );
          if (active) setProducts(res.data);
        } else {
          if (active) setProducts([]);
        }
      } catch {
        if (active) setProducts([]);
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [user, ids]);

  const visibleProducts = products.filter((p) => ids.includes(p._id));

  return (
    <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-600">Saved Items</p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-brand-700 sm:text-4xl">
            My Wishlist ({visibleProducts.length})
          </h1>
          {!user && visibleProducts.length > 0 && (
            <p className="mt-1 text-xs text-foreground/65">
              <Link href="/login?next=/wishlist" className="font-semibold text-brand-700 underline">
                Sign in
              </Link>{" "}
              to sync your saved wishlist items across devices.
            </p>
          )}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="glass-card aspect-[3/4] animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : visibleProducts.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-x-4 sm:gap-y-8 lg:grid-cols-4">
          {visibleProducts.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      ) : (
        <div className="glass-surface mx-auto max-w-xl rounded-3xl p-12 text-center">
          <div className="glass-pill mx-auto grid h-14 w-14 place-items-center rounded-2xl text-brand-600">
            <HeartIcon width={26} height={26} />
          </div>
          <h2 className="mt-4 font-serif text-3xl font-semibold text-brand-700">Your Wishlist is Empty</h2>
          <p className="mt-2 text-sm text-foreground/65">
            Tap the heart icon on any product to save your favorites here.
          </p>
          <Link
            href="/products"
            className="mt-7 inline-block rounded-full bg-brand-700 px-8 py-3 text-sm font-semibold text-white hover:bg-brand-600"
          >
            Explore Collection
          </Link>
        </div>
      )}
    </div>
  );
}
