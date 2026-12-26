"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/store/cart";
import { formatPrice } from "@/lib/format";
import { getSiteSettings } from "@/services/admin.service";
import { BagIcon, CheckCircleIcon } from "@/components/ui/Icons";

export default function CartPage() {
  const { items, subtotal, totalItems, updateQuantity, removeItem, clearCart } = useCart();
  const [zone, setZone] = useState<"dhaka" | "outside">("dhaka");
  const [shipping, setShipping] = useState({ insideDhaka: 60, outsideDhaka: 120, freeShippingThreshold: 5000 });

  useEffect(() => {
    getSiteSettings()
      .then((res) => {
        if (res.data?.shipping) setShipping(res.data.shipping);
      })
      .catch(() => {});
  }, []);

  const isFree = shipping.freeShippingThreshold > 0 && subtotal >= shipping.freeShippingThreshold;
  const deliveryFee = items.length === 0 ? 0 : isFree ? 0 : zone === "dhaka" ? shipping.insideDhaka : shipping.outsideDhaka;
  const total = subtotal + deliveryFee;
  const remainingForFree = Math.max(0, shipping.freeShippingThreshold - subtotal);

  if (!items.length) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
        <div className="glass-surface rounded-3xl p-10">
          <div className="glass-pill mx-auto grid h-14 w-14 place-items-center rounded-2xl text-brand-600">
            <BagIcon width={26} height={26} />
          </div>
          <h1 className="mt-4 font-serif text-4xl font-semibold text-brand-700">Your Cart is Empty</h1>
          <p className="mt-2 text-sm text-foreground/65">
            Discover our curated sarees, three pieces, kurtis, and abayas to add to your bag.
          </p>
          <Link
            href="/products"
            className="mt-7 inline-block rounded-full bg-brand-700 px-8 py-3 text-sm font-semibold text-white transition hover:bg-brand-600"
          >
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3 sm:mb-8 sm:gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-500">Shopping Bag</p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-brand-700 sm:text-4xl">
            Your Cart ({totalItems})
          </h1>
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="text-xs font-semibold text-red-600 hover:underline"
        >
          Clear Cart
        </button>
      </div>

      {/* Free shipping progress */}
      {shipping.freeShippingThreshold > 0 && (
        <div className="glass-surface mb-6 rounded-2xl p-4 text-xs">
          {isFree ? (
            <p className="flex items-center gap-1.5 font-semibold text-emerald-700">
              <CheckCircleIcon width={15} height={15} />
              Congratulations! You unlocked FREE delivery.
            </p>
          ) : (
            <p className="text-foreground/70">
              Add <b className="text-brand-700">{formatPrice(remainingForFree)}</b> more for{" "}
              <b className="text-brand-700">FREE Delivery</b>!
            </p>
          )}
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-brand-100">
            <div
              className="h-full rounded-full bg-gold-500 transition-all"
              style={{ width: `${Math.min(100, (subtotal / shipping.freeShippingThreshold) * 100)}%` }}
            />
          </div>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        {/* Items */}
        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={item.key}
              className="glass-card flex gap-3 rounded-2xl p-3 sm:gap-4 sm:p-4"
            >
              <Link
                href={`/products/${item.slug}`}
                className="relative h-24 w-19 shrink-0 overflow-hidden rounded-xl bg-brand-100 sm:h-28 sm:w-22"
              >
                {item.image && (
                  <Image src={item.image} alt={item.name} fill sizes="90px" className="object-cover" />
                )}
              </Link>

              <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      href={`/products/${item.slug}`}
                      className="line-clamp-1 font-medium text-foreground hover:text-brand-600"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-foreground/60">
                      {[item.size && `Size: ${item.size}`, item.color && `Color: ${item.color}`]
                        .filter(Boolean)
                        .join(" · ") || "Standard"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.key)}
                    className="text-xs font-medium text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center rounded-full border border-brand-200">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.key, item.quantity - 1)}
                      className="px-3 py-1 text-sm font-bold text-brand-700"
                    >
                      −
                    </button>
                    <span className="w-7 text-center text-xs font-semibold">{item.quantity}</span>
                    <button
                      type="button"
                      disabled={item.quantity >= (item.stock || 99)}
                      onClick={() => updateQuantity(item.key, item.quantity + 1)}
                      className="px-3 py-1 text-sm font-bold text-brand-700 disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="font-semibold text-brand-700">{formatPrice(item.price * item.quantity)}</p>
                    {item.quantity > 1 && (
                      <p className="text-[11px] text-foreground/50">{formatPrice(item.price)} each</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <aside className="glass-surface h-fit rounded-3xl p-6 space-y-5">
          <h2 className="font-serif text-2xl font-semibold text-brand-700">Order Summary</h2>

          <div className="space-y-2 text-xs">
            <p className="font-semibold text-foreground/70">Delivery Area</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setZone("dhaka")}
                className={`rounded-xl border px-2 py-2 text-[11px] font-semibold transition sm:px-3 sm:text-xs ${
                  zone === "dhaka"
                    ? "border-brand-700 bg-brand-50 text-brand-700"
                    : "border-brand-200 text-foreground/70"
                }`}
              >
                Inside Dhaka ({formatPrice(shipping.insideDhaka)})
              </button>
              <button
                type="button"
                onClick={() => setZone("outside")}
                className={`rounded-xl border px-2 py-2 text-[11px] font-semibold transition sm:px-3 sm:text-xs ${
                  zone === "outside"
                    ? "border-brand-700 bg-brand-50 text-brand-700"
                    : "border-brand-200 text-foreground/70"
                }`}
              >
                Outside Dhaka ({formatPrice(shipping.outsideDhaka)})
              </button>
            </div>
          </div>

          <div className="space-y-2.5 border-y border-brand-100 py-4 text-sm">
            <div className="flex justify-between">
              <span className="text-foreground/70">Subtotal</span>
              <span className="font-medium">{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-foreground/70">Delivery Fee</span>
              <span className="font-medium">{deliveryFee === 0 ? "FREE" : formatPrice(deliveryFee)}</span>
            </div>
            <div className="flex justify-between pt-2 text-base font-bold text-brand-700">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>

          <Link
            href="/checkout"
            className="block w-full rounded-full bg-brand-700 py-3.5 text-center text-sm font-semibold text-white shadow-lg shadow-brand-700/20 transition hover:bg-brand-600"
          >
            Proceed to Checkout →
          </Link>
          <Link
            href="/products"
            className="block text-center text-xs font-semibold text-brand-600 hover:underline"
          >
            ← Continue Shopping
          </Link>
        </aside>
      </div>
    </div>
  );
}
