"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BagIcon, CloseIcon, GridIcon, HomeIcon, StoreIcon, UserIcon } from "@/components/ui/Icons";
import { useCart } from "@/store/cart";
import { useAuth } from "@/store/auth";
import { getCategories } from "@/services/category.service";
import type { Category } from "@/types";

const emptySubscribe = () => () => {};

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { totalItems } = useCart();
  const { user } = useAuth();
  const isClient = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const [catSheetOpen, setCatSheetOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    if (!catSheetOpen || categories.length > 0) return;
    getCategories()
      .then((res) => setCategories(res.data))
      .catch(() => {});
  }, [catSheetOpen, categories.length]);

  const navItemClass = (active: boolean) =>
    `relative flex flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl py-2 transition-all duration-200 ${
      active
        ? "bg-brand-700 text-white shadow-md shadow-brand-700/25"
        : "text-brand-700/80 hover:text-brand-700 active:scale-95"
    }`;

  return (
    <>
      {/* Glassmorphic Categories Bottom Sheet */}
      {catSheetOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            onClick={() => setCatSheetOpen(false)}
            className="absolute inset-0 bg-brand-900/35 backdrop-blur-xs"
          />
          <div className="glass-nav absolute inset-x-3 bottom-22 max-h-[70vh] overflow-y-auto rounded-3xl p-5 shadow-2xl">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-brand-700/20" />
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-serif text-2xl font-semibold text-brand-700">Categories</h3>
              <button
                type="button"
                onClick={() => setCatSheetOpen(false)}
                className="glass-pill grid h-8 w-8 place-items-center rounded-full text-brand-700"
                aria-label="Close categories"
              >
                <CloseIcon width={15} height={15} />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {categories.map((c) => (
                <Link
                  key={c._id}
                  href={`/products?category=${c.slug}`}
                  onClick={() => setCatSheetOpen(false)}
                  className="glass-card flex flex-col items-center rounded-2xl p-2.5 text-center"
                >
                  <div className="relative h-14 w-14 overflow-hidden rounded-full ring-2 ring-white/80">
                    {c.image?.url ? (
                      <Image src={c.image.url} alt={c.name} fill sizes="56px" className="object-cover" />
                    ) : (
                      <div className="grid h-full w-full place-items-center bg-brand-100 text-[10px] text-brand-700">
                        {c.name.slice(0, 2)}
                      </div>
                    )}
                  </div>
                  <span className="mt-2 line-clamp-1 text-xs font-semibold text-brand-700">{c.name}</span>
                </Link>
              ))}
            </div>

            <Link
              href="/products"
              onClick={() => setCatSheetOpen(false)}
              className="mt-4 block w-full rounded-full bg-brand-700 py-2.5 text-center text-xs font-semibold text-white"
            >
              Browse All Products →
            </Link>
          </div>
        </div>
      )}

      {/* Floating Lucid-Glass Mobile Bottom App Bar (Customer-facing only) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 px-3 pb-safe pt-2 md:hidden"
      >
        <div className="glass-nav mx-auto flex max-w-md items-center gap-1 rounded-[1.75rem] p-1.5">
          <Link
            href="/"
            onClick={() => setCatSheetOpen(false)}
            className={navItemClass(pathname === "/" && !catSheetOpen)}
          >
            <HomeIcon width={20} height={20} />
            <span className="text-[10px] font-semibold">Home</span>
          </Link>

          <Link
            href="/products"
            onClick={() => setCatSheetOpen(false)}
            className={navItemClass(pathname.startsWith("/products") && !catSheetOpen)}
          >
            <StoreIcon width={20} height={20} />
            <span className="text-[10px] font-semibold">Shop</span>
          </Link>

          <button
            type="button"
            onClick={() => setCatSheetOpen((o) => !o)}
            className={navItemClass(catSheetOpen)}
          >
            <GridIcon width={20} height={20} />
            <span className="text-[10px] font-semibold">Categories</span>
          </button>

          <Link
            href="/cart"
            onClick={() => setCatSheetOpen(false)}
            className={navItemClass((pathname === "/cart" || pathname === "/checkout") && !catSheetOpen)}
          >
            <span className="relative inline-flex items-center justify-center">
              <BagIcon width={20} height={20} />
              {isClient && totalItems > 0 && (
                <span className="absolute -right-2 -top-1 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-gold-500 px-1 text-[9px] font-bold leading-none text-white ring-1 ring-white">
                  {totalItems > 99 ? "99+" : totalItems}
                </span>
              )}
            </span>
            <span className="text-[10px] font-semibold">Cart</span>
          </Link>

          <Link
            href={user ? "/account" : "/login"}
            onClick={() => setCatSheetOpen(false)}
            className={navItemClass(
              (pathname.startsWith("/account") || pathname.startsWith("/login") || pathname.startsWith("/register")) &&
                !catSheetOpen
            )}
          >
            <UserIcon width={20} height={20} />
            <span className="text-[10px] font-semibold">Account</span>
          </Link>
        </div>
      </nav>
    </>
  );
}
