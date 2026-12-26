"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { trackOrderApi } from "@/services/auth.service";
import type { Order, OrderStatus } from "@/types";
import { formatPrice } from "@/lib/format";
import { COURIER_LABELS } from "@/lib/courier";
import { CheckIcon, CloseIcon, TruckIcon } from "@/components/ui/Icons";

const STEPS: { key: OrderStatus; label: string; desc: string }[] = [
  { key: "pending", label: "Order Placed", desc: "Order received" },
  { key: "confirmed", label: "Confirmed", desc: "Verified by team" },
  { key: "processing", label: "Packing", desc: "Preparing parcel" },
  { key: "shipped", label: "Shipped", desc: "On the way" },
  { key: "delivered", label: "Delivered", desc: "Handed over" },
];

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const initialOrder = searchParams.get("order") || "";
  const initialPhone = searchParams.get("phone") || "";

  const [orderNumber, setOrderNumber] = useState(initialOrder);
  const [phone, setPhone] = useState(initialPhone);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const lookup = useCallback(async (num: string, ph: string) => {
    if (!num.trim() || !ph.trim()) return;
    setError("");
    setLoading(true);
    try {
      const res = await trackOrderApi({ orderNumber: num, phone: ph });
      setOrder(res.data);
    } catch (err) {
      setOrder(null);
      setError(err instanceof Error ? err.message : "Order not found");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!initialOrder || !initialPhone) return;
    let active = true;
    trackOrderApi({ orderNumber: initialOrder, phone: initialPhone })
      .then((res) => {
        if (active) setOrder(res.data);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Order not found");
      });
    return () => {
      active = false;
    };
  }, [initialOrder, initialPhone]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    lookup(orderNumber, phone);
  };

  const currentIdx = order ? STEPS.findIndex((s) => s.key === order.orderStatus) : -1;

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-10 sm:px-6 sm:py-14">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-600">Live Status</p>
        <h1 className="mt-1 font-serif text-4xl font-semibold text-brand-700 sm:text-5xl">Track Your Order</h1>
        <p className="mt-2 text-sm text-foreground/65">
          Enter your Order Number and Phone Number to check the live delivery status of your parcel.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="glass-surface grid gap-3 rounded-3xl p-5 sm:grid-cols-[1fr_1fr_auto] sm:p-6">
        <input
          required
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
          placeholder="Order # (e.g. MF-...)"
          className="rounded-xl border border-white/80 bg-white/80 px-4 py-3 text-sm outline-none focus:border-brand-600 focus:bg-white"
        />
        <input
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Phone (01XXXXXXXXX)"
          className="rounded-xl border border-white/80 bg-white/80 px-4 py-3 text-sm outline-none focus:border-brand-600 focus:bg-white"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-brand-700 px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-brand-600 disabled:opacity-50"
        >
          {loading ? "Checking..." : "Track"}
        </button>
      </form>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-center text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      {order && (
        <div className="glass-surface space-y-6 rounded-3xl p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-100 pb-4">
            <div className="min-w-0">
              <p className="text-xs text-foreground/60">Order Number</p>
              <p className="break-all font-mono text-lg font-bold text-brand-700 sm:text-xl">{order.orderNumber}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-foreground/60">Total Amount</p>
              <p className="font-serif text-xl font-semibold text-brand-700 sm:text-2xl">{formatPrice(order.total)}</p>
            </div>
          </div>

          {/* Status Timeline */}
          {order.orderStatus === "cancelled" ? (
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-5 text-center">
              <CloseIcon width={18} height={18} className="text-red-700" />
              <p className="text-base font-semibold text-red-700">This order has been cancelled</p>
            </div>
          ) : (
            <>
              {/* Vertical App Timeline on Mobile (< sm) */}
              <div className="space-y-3 sm:hidden">
                {STEPS.map((step, i) => {
                  const done = i <= currentIdx;
                  const active = i === currentIdx;
                  const isLast = i === STEPS.length - 1;
                  return (
                    <div key={step.key} className="flex items-start gap-3">
                      <div className="flex flex-col items-center">
                        <div
                          className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-bold transition ${
                            done
                              ? "bg-brand-700 text-white shadow-sm shadow-brand-700/25"
                              : "bg-brand-100 text-brand-700/45"
                          } ${active ? "ring-4 ring-gold-300" : ""}`}
                        >
                          {done ? <CheckIcon width={14} height={14} /> : i + 1}
                        </div>
                        {!isLast && (
                          <div
                            className={`mt-1 h-5 w-0.5 rounded-full ${
                              i < currentIdx ? "bg-brand-700" : "bg-brand-200/80"
                            }`}
                          />
                        )}
                      </div>
                      <div className="pt-1">
                        <p className={`text-xs font-semibold ${done ? "text-brand-700" : "text-foreground/45"}`}>
                          {step.label}
                        </p>
                        <p className="text-[11px] text-foreground/55">{step.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 5-Column Horizontal Stepper on Tablet & Desktop (sm+) */}
              <div className="hidden grid-cols-5 gap-2 sm:grid">
                {STEPS.map((step, i) => {
                  const done = i <= currentIdx;
                  const active = i === currentIdx;
                  return (
                    <div key={step.key} className="flex flex-col items-center text-center">
                      <div
                        className={`grid h-9 w-9 place-items-center rounded-full text-xs font-bold transition ${
                          done
                            ? "bg-brand-700 text-white shadow-md shadow-brand-700/25"
                            : "bg-brand-100 text-brand-700/45"
                        } ${active ? "ring-4 ring-gold-300" : ""}`}
                      >
                        {done ? <CheckIcon width={15} height={15} /> : i + 1}
                      </div>
                      <p className={`mt-2 text-[11px] font-semibold ${done ? "text-brand-700" : "text-foreground/45"}`}>
                        {step.label}
                      </p>
                      <p className="text-[10px] text-foreground/50">{step.desc}</p>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* Details */}
          <div className="grid gap-4 border-t border-brand-100 pt-5 text-xs sm:grid-cols-2">
            <div>
              <p className="font-semibold uppercase tracking-wider text-brand-700">Items</p>
              <ul className="mt-2 space-y-1.5">
                {order.items.map((it, i) => (
                  <li key={i} className="flex justify-between rounded-xl bg-white/65 px-3 py-2">
                    <span>
                      <b>{it.name}</b> × {it.quantity}
                    </span>
                    <span className="font-semibold">{formatPrice(it.price * it.quantity)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="font-semibold uppercase tracking-wider text-brand-700">Delivery To</p>
              <div className="mt-2 rounded-xl bg-white/65 p-3 leading-relaxed">
                <p className="font-semibold">{order.shippingAddress.fullName}</p>
                <p>{order.shippingAddress.phone}</p>
                <p>
                  {[order.shippingAddress.addressLine, order.shippingAddress.area, order.shippingAddress.district]
                    .filter(Boolean)
                    .join(", ")}
                </p>
                <p className="mt-1.5 font-medium text-brand-700">
                  Payment: {order.paymentMethod.toUpperCase()} ({order.paymentStatus})
                </p>
                {order.courier?.provider && (
                  <div className="mt-2 border-t border-brand-100 pt-2">
                    <p className="inline-flex items-center gap-1.5 font-semibold text-brand-700">
                      <TruckIcon width={14} height={14} />
                      Courier: {COURIER_LABELS[order.courier.provider]}
                    </p>
                    {order.courier.trackingCode && (
                      <p className="mt-0.5 font-mono text-[11px] text-foreground/75">
                        Tracking Code: <b>{order.courier.trackingCode}</b>
                      </p>
                    )}
                    {order.courier.consignmentId && (
                      <p className="font-mono text-[11px] text-foreground/75">
                        Consignment ID: <b>{order.courier.consignmentId}</b>
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-3xl p-10"><div className="glass-surface h-64 animate-pulse rounded-3xl" /></div>}>
      <TrackOrderContent />
    </Suspense>
  );
}
