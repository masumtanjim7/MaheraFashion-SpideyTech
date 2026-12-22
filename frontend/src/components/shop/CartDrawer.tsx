"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/store/cart";
import { formatPrice } from "@/lib/format";
import { getSiteSettings } from "@/services/admin.service";
import { BagIcon, CheckCircleIcon, CloseIcon } from "@/components/ui/Icons";

export default function CartDrawer() {
  const { items, totalItems, subtotal, drawerOpen, closeDrawer, updateQuantity, removeItem } = useCart();
  const [freeThreshold, setFreeThreshold] = useState(5000);

  useEffect(() => {
    if (!drawerOpen) return;
    let active = true;
    getSiteSettings()
      .then((res) => {
        if (active && res.data?.shipping?.freeShippingThreshold !== undefined) {
          setFreeThreshold(res.data.shipping.freeShippingThreshold);
        }
      })
      .catch(() => {});

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      active = false;
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [drawerOpen, closeDrawer]);

  if (!drawerOpen) return null;

  const isFree = freeThreshold > 0 && subtotal >= freeThreshold;
  const remaining = Math.max(0, freeThreshold - subtotal);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        onClick={closeDrawer}
        className="absolute inset-0 bg-brand-900/35 backdrop-blur-xs transition-opacity"
      />

      {/* Frosted Lucid-Glass Drawer */}
      <aside
        aria-label="Shopping bag"
        className="glass-nav relative z-10 flex h-full w-full max-w-md flex-col border-y-0 border-r-0 shadow-2xl sm:rounded-l-3xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-brand-100/80 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <BagIcon width={20} height={20} className="text-brand-700" />
            <h2 className="font-serif text-2xl font-semibold text-brand-700">
              Shopping Bag <span className="text-base font-sans font-semibold text-gold-600">({totalItems})</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close shopping bag"
            className="glass-pill grid h-9 w-9 place-items-center rounded-full text-brand-700 hover:bg-white"
          >
            <CloseIcon width={16} height={16} />
          </button>
        </div>

        {/* Free Shipping Progress */}
        {items.length > 0 && freeThreshold > 0 && (
          <div className="border-b border-brand-100/70 bg-white/55 px-5 py-3 text-xs">
            {isFree ? (
              <p className="flex items-center gap-1.5 font-semibold text-emerald-700">
                <CheckCircleIcon width={14} height={14} />
                You unlocked FREE delivery!
              </p>
            ) : (
              <p className="text-foreground/75">
                Add <b className="text-brand-700">{formatPrice(remaining)}</b> more for{" "}
                <b className="text-brand-700">FREE delivery</b>
              </p>
            )}
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-brand-100">
              <div
                className="h-full rounded-full bg-gold-500 transition-all duration-300"
                style={{ width: `${Math.min(100, (subtotal / freeThreshold) * 100)}%` }}
              />
            </div>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {!items.length ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="glass-pill grid h-14 w-14 place-items-center rounded-2xl text-brand-600">
                <BagIcon width={26} height={26} />
              </div>
              <p className="mt-4 font-serif text-2xl font-semibold text-brand-700">Your bag is empty</p>
              <p className="mt-1 max-w-xs text-xs text-foreground/65">
                Add your favorite outfits to review them here anytime.
              </p>
              <Link
                href="/products"
                onClick={closeDrawer}
                className="mt-6 rounded-full bg-brand-700 px-7 py-2.5 text-xs font-semibold text-white hover:bg-brand-600"
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div key={item.key} className="glass-card flex gap-3.5 rounded-2xl p-3">
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={closeDrawer}
                    className="relative h-22 w-17 shrink-0 overflow-hidden rounded-xl bg-brand-100"
                  >
                    {item.image && (
                      <Image src={item.image} alt={item.name} fill sizes="72px" className="object-cover" />
                    )}
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/products/${item.slug}`}
                          onClick={closeDrawer}
                          className="line-clamp-1 text-sm font-semibold text-foreground hover:text-brand-600"
                        >
                          {item.name}
                        </Link>
                        <p className="text-[11px] text-foreground/60">
                          {[item.size && `Size: ${item.size}`, item.color && `Color: ${item.color}`]
                            .filter(Boolean)
                            .join(" · ") || "Standard"}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        aria-label="Remove item"
                        className="rounded-lg p-1 text-foreground/45 hover:bg-red-50 hover:text-red-600"
                      >
                        <CloseIcon width={14} height={14} />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="flex items-center rounded-full border border-brand-200 bg-white/90">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity - 1)}
                          className="px-2.5 py-0.5 text-xs font-bold text-brand-700"
                        >
                          −
                        </button>
                        <span className="w-6 text-center text-xs font-semibold">{item.quantity}</span>
                        <button
                          type="button"
                          disabled={item.quantity >= (item.stock || 99)}
                          onClick={() => updateQuantity(item.key, item.quantity + 1)}
                          className="px-2.5 py-0.5 text-xs font-bold text-brand-700 disabled:opacity-40"
                        >
                          +
                        </button>
                      </div>

                      <p className="text-sm font-bold text-brand-700">{formatPrice(item.price * item.quantity)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sticky Footer */}
        {items.length > 0 && (
          <div className="space-y-3 border-t border-brand-100/80 bg-white/70 px-5 py-4 pb-safe">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-medium text-foreground/75">Subtotal</span>
              <span className="font-serif text-2xl font-semibold text-brand-700">{formatPrice(subtotal)}</span>
            </div>
            <p className="text-[11px] text-foreground/55">Delivery fee calculated at checkout.</p>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/cart"
                onClick={closeDrawer}
                className="glass-pill rounded-full py-2.5 text-center text-xs font-semibold text-brand-700 transition hover:bg-white"
              >
                View Cart
              </Link>
              <Link
                href="/checkout"
                onClick={closeDrawer}
                className="rounded-full bg-brand-700 py-2.5 text-center text-xs font-semibold text-white shadow-md shadow-brand-700/20 transition hover:bg-brand-600"
              >
                Checkout →
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
