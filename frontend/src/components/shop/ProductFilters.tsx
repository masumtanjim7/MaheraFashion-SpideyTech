"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import type { Category, ProductSort } from "@/types";
import { StarIcon } from "@/components/ui/Icons";

interface Props {
  categories: Category[];
  activeCategory: string;
  activeSort: ProductSort;
  initialSearch: string;
  featuredOnly: boolean;
}

export default function ProductFilters({
  categories,
  activeCategory,
  activeSort,
  initialSearch,
  featuredOnly,
}: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(initialSearch);

  const updateParams = (updates: Record<string, string | null>) => {
    const sp = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (v === null || v === "") sp.delete(k);
      else sp.set(k, v);
    });
    sp.delete("page");
    const q = sp.toString();
    router.push(`/products${q ? `?${q}` : ""}`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({ search: search.trim() || null });
  };

  return (
    <div className="space-y-4">
      <div className="glass-surface flex flex-col gap-3 rounded-2xl p-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:p-4">
        <form onSubmit={handleSearch} className="flex w-full flex-1 gap-2 sm:min-w-[200px] sm:max-w-md">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search saree, kurti, abaya..."
            className="min-w-0 w-full rounded-xl border border-white/80 bg-white/75 px-3.5 py-2 text-sm outline-none focus:border-brand-600 focus:bg-white"
          />
          <button
            type="submit"
            className="shrink-0 rounded-xl bg-brand-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-600 active:scale-95"
          >
            Search
          </button>
        </form>

        <div className="flex w-full items-center gap-2 sm:w-auto">
          <button
            type="button"
            onClick={() => updateParams({ featured: featuredOnly ? null : "true" })}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              featuredOnly
                ? "bg-gold-500 text-white shadow-sm"
                : "glass-pill text-brand-700 hover:bg-white"
            }`}
          >
            <StarIcon width={13} height={13} />
            Featured
          </button>

          <select
            aria-label="Sort products"
            value={activeSort}
            onChange={(e) => updateParams({ sort: e.target.value })}
            className="glass-pill min-w-0 flex-1 rounded-xl px-3 py-2 text-xs font-semibold text-brand-700 outline-none focus:border-brand-600 sm:flex-none sm:px-3.5"
          >
            <option value="newest">Sort: Newest</option>
            <option value="popular">Sort: Best Sellers</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </div>

      {/* Category pills — horizontal app scroll on mobile */}
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 no-scrollbar md:mx-0 md:flex-wrap md:px-0">
        <button
          type="button"
          onClick={() => updateParams({ category: null })}
          className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
            !activeCategory
              ? "bg-brand-700 text-white shadow-sm"
              : "glass-pill text-brand-700 hover:bg-white"
          }`}
        >
          All
        </button>
        {categories.map((c) => (
          <button
            key={c._id}
            type="button"
            onClick={() => updateParams({ category: c.slug })}
            className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              activeCategory === c.slug
                ? "bg-brand-700 text-white shadow-sm"
                : "glass-pill text-brand-700 hover:bg-white"
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>
    </div>
  );
}
