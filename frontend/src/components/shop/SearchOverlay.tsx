"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getProducts } from "@/services/product.service";
import { getCategories } from "@/services/category.service";
import type { Category, Product } from "@/types";
import { formatPrice } from "@/lib/format";
import { trackSearch } from "@/lib/metaPixel";
import { ArrowRightIcon, CloseIcon, SearchIcon } from "@/components/ui/Icons";

const RECENT_KEY = "mahera_recent_searches_v1";

const loadRecent = (): string[] => {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.slice(0, 5) : [];
  } catch {
    return [];
  }
};

const saveRecent = (term: string) => {
  const clean = term.trim();
  if (!clean) return;
  const next = [clean, ...loadRecent().filter((x) => x.toLowerCase() !== clean.toLowerCase())].slice(0, 5);
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
};

export default function SearchTrigger() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [featured, setFeatured] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Load discovery data & focus input when opened
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => {
      inputRef.current?.focus();
      setRecent(loadRecent());
    }, 20);

    let active = true;
    if (!categories.length) {
      getCategories()
        .then((res) => {
          if (active) setCategories(res.data);
        })
        .catch(() => {});
    }
    if (!featured.length) {
      getProducts({ featured: true, limit: 4 })
        .then((res) => {
          if (active) setFeatured(res.data);
        })
        .catch(() => {});
    }

    return () => {
      active = false;
      clearTimeout(t);
      document.body.style.overflow = "";
    };
  }, [open, categories.length, featured.length]);

  // Debounced live search
  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    if (!trimmed) {
      return;
    }

    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await getProducts({ search: trimmed, limit: 6 });
        if (active) setResults(res.data);
      } catch {
        if (active) setResults([]);
      } finally {
        if (active) setLoading(false);
      }
    }, 220);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, open]);

  const submitSearch = (term = query) => {
    const clean = term.trim();
    if (!clean) return;
    saveRecent(clean);
    trackSearch(clean);
    setOpen(false);
    router.push(`/products?search=${encodeURIComponent(clean)}`);
  };

  const clearRecent = () => {
    try {
      localStorage.removeItem(RECENT_KEY);
    } catch {
      // ignore
    }
    setRecent([]);
  };

  const trimmedQuery = query.trim();

  return (
    <>
      {/* Header Search Button */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search products"
        className="glass-pill flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium text-brand-700/85 transition hover:bg-white active:scale-95 sm:px-3.5 sm:py-2"
      >
        <SearchIcon width={16} height={16} />
        <span>Search</span>
        <kbd className="hidden rounded bg-brand-100/80 px-1.5 py-0.5 font-sans text-[10px] font-semibold text-brand-700/70 lg:inline">
          Ctrl K
        </kbd>
      </button>

      {/* Instant Live Search Overlay */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center px-3 pt-4 sm:px-6 sm:pt-14">
          <div
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-brand-900/40 backdrop-blur-sm"
          />

          <div
            role="dialog"
            aria-label="Search Mahera Fashion"
            className="glass-nav relative z-10 flex max-h-[85dvh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl shadow-2xl"
          >
            {/* Search Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitSearch();
              }}
              className="flex items-center gap-3 border-b border-brand-100/90 px-4 py-3.5 sm:px-5"
            >
              <SearchIcon width={20} height={20} className="shrink-0 text-brand-600" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search sarees, kurtis, abayas, lehengas..."
                className="w-full bg-transparent text-sm font-medium text-foreground placeholder:text-foreground/45 outline-none sm:text-base"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setResults([]);
                    inputRef.current?.focus();
                  }}
                  className="rounded-full bg-brand-100/80 px-2.5 py-1 text-[11px] font-semibold text-brand-700 hover:bg-brand-100"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close search"
                className="glass-pill grid h-8 w-8 shrink-0 place-items-center rounded-full text-brand-700 hover:bg-white"
              >
                <CloseIcon width={15} height={15} />
              </button>
            </form>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5">
              {trimmedQuery ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold uppercase tracking-wider text-gold-600">
                      {loading ? "Searching..." : `Results for "${trimmedQuery}"`}
                    </span>
                    <button
                      type="button"
                      onClick={() => submitSearch()}
                      className="inline-flex items-center gap-1 font-semibold text-brand-700 hover:underline"
                    >
                      View all results
                      <ArrowRightIcon width={13} height={13} />
                    </button>
                  </div>

                  {loading ? (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="h-20 animate-pulse rounded-2xl bg-white/70" />
                      ))}
                    </div>
                  ) : results.length > 0 ? (
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {results.map((p) => (
                        <Link
                          key={p._id}
                          href={`/products/${p.slug}`}
                          onClick={() => {
                            saveRecent(trimmedQuery);
                            setOpen(false);
                          }}
                          className="glass-card flex items-center gap-3 rounded-2xl p-2.5"
                        >
                          <div className="relative h-16 w-13 shrink-0 overflow-hidden rounded-xl bg-brand-100">
                            {p.images[0]?.url && (
                              <Image src={p.images[0].url} alt={p.name} fill sizes="56px" className="object-cover" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-gold-600">
                              {p.category?.name}
                            </p>
                            <p className="line-clamp-1 text-sm font-semibold text-foreground">{p.name}</p>
                            <div className="mt-0.5 flex items-baseline gap-1.5">
                              <span className="text-xs font-bold text-brand-700">
                                {formatPrice(p.discountPrice ?? p.price)}
                              </span>
                              {p.discountPrice && (
                                <span className="text-[10px] text-foreground/40 line-through">
                                  {formatPrice(p.price)}
                                </span>
                              )}
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-2xl bg-white/60 p-8 text-center">
                      <p className="font-serif text-xl font-semibold text-brand-700">No matching products</p>
                      <p className="mt-1 text-xs text-foreground/60">
                        Try searching by category like Saree, Kurti, Abaya, or Three Piece.
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Recent Searches */}
                  {recent.length > 0 && (
                    <div>
                      <div className="mb-2 flex items-center justify-between text-xs">
                        <span className="font-semibold uppercase tracking-wider text-foreground/60">
                          Recent Searches
                        </span>
                        <button
                          type="button"
                          onClick={clearRecent}
                          className="text-[11px] font-semibold text-brand-600 hover:underline"
                        >
                          Clear
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {recent.map((term) => (
                          <button
                            key={term}
                            type="button"
                            onClick={() => setQuery(term)}
                            className="glass-pill rounded-full px-3.5 py-1.5 text-xs font-medium text-brand-700 hover:bg-white"
                          >
                            {term}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Quick Categories */}
                  {categories.length > 0 && (
                    <div>
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-foreground/60">
                        Browse Categories
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {categories.map((c) => (
                          <Link
                            key={c._id}
                            href={`/products?category=${c.slug}`}
                            onClick={() => setOpen(false)}
                            className="glass-pill rounded-full px-3.5 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-700 hover:text-white"
                          >
                            {c.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Trending / Featured Picks */}
                  {featured.length > 0 && (
                    <div>
                      <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-gold-600">
                        Popular Right Now
                      </p>
                      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                        {featured.map((p) => (
                          <Link
                            key={p._id}
                            href={`/products/${p.slug}`}
                            onClick={() => setOpen(false)}
                            className="glass-card rounded-2xl p-2"
                          >
                            <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-brand-100">
                              {p.images[0]?.url && (
                                <Image src={p.images[0].url} alt={p.name} fill sizes="140px" className="object-cover" />
                              )}
                            </div>
                            <p className="mt-2 line-clamp-1 text-xs font-semibold text-foreground">{p.name}</p>
                            <p className="text-xs font-bold text-brand-700">
                              {formatPrice(p.discountPrice ?? p.price)}
                            </p>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
