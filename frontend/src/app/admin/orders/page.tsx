"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import type { Order, OrderStatus, PaymentStatus } from "@/types";
import { deleteOrder, getAdminOrders, updateOrder } from "@/services/admin.service";
import { formatPrice } from "@/lib/format";

const ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

const PAYMENT_STATUSES: PaymentStatus[] = ["pending", "paid", "failed", "refunded"];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [proofPreview, setProofPreview] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const showToast = (type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3000);
  };

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAdminOrders({ status: statusFilter, search });
      setOrders(res.data);
    } catch (e) {
      showToast("err", e instanceof Error ? e.message : "Failed to load orders");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    const t = setTimeout(loadOrders, 200);
    return () => clearTimeout(t);
  }, [loadOrders]);

  const handleStatusChange = async (
    id: string,
    patch: { orderStatus?: OrderStatus; paymentStatus?: PaymentStatus },
    msg = "Order updated"
  ) => {
    try {
      const res = await updateOrder(id, patch);
      setOrders((prev) => prev.map((o) => (o._id === id ? res.data : o)));
      showToast("ok", msg);
    } catch (e) {
      showToast("err", e instanceof Error ? e.message : "Update failed");
    }
  };

  const handleDelete = async (o: Order) => {
    if (!confirm(`Order ${o.orderNumber} delete korbe?`)) return;
    try {
      await deleteOrder(o._id);
      setOrders((prev) => prev.filter((x) => x._id !== o._id));
      showToast("ok", "Order deleted");
    } catch (e) {
      showToast("err", e instanceof Error ? e.message : "Delete failed");
    }
  };

  return (
    <div className="space-y-5">
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lg ${
            toast.type === "ok" ? "bg-emerald-600" : "bg-red-600"
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* Fullscreen Payment Screenshot Lightbox */}
      {proofPreview && (
        <div
          onClick={() => setProofPreview(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <div className="relative h-[80vh] w-full max-w-2xl" onClick={(e) => e.stopPropagation()}>
            <Image src={proofPreview} alt="Payment Screenshot" fill sizes="90vw" className="object-contain" />
            <button
              type="button"
              onClick={() => setProofPreview(null)}
              className="absolute right-2 top-2 grid h-9 w-9 place-items-center rounded-full bg-white text-sm font-bold text-brand-900 shadow-lg"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-100 bg-white p-4">
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setStatusFilter("")}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              !statusFilter ? "bg-brand-700 text-white" : "bg-brand-50 text-brand-700 hover:bg-brand-100"
            }`}
          >
            All
          </button>
          {ORDER_STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize transition ${
                statusFilter === s ? "bg-brand-700 text-white" : "bg-brand-50 text-brand-700 hover:bg-brand-100"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search order #, name, phone..."
          className="w-full max-w-xs rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
        />
      </div>

      {/* List */}
      <div className="space-y-3">
        {loading ? (
          <div className="rounded-2xl bg-white p-10 text-center text-sm text-foreground/50">Loading orders...</div>
        ) : !orders.length ? (
          <div className="rounded-2xl bg-white p-10 text-center text-sm text-foreground/50">No orders found.</div>
        ) : (
          orders.map((o) => {
            const isOpen = expanded === o._id;
            const hasProof = Boolean(
              o.paymentProof?.transactionId || o.paymentProof?.screenshot?.url || o.paymentProof?.senderNumber
            );
            const needsVerify =
              (o.paymentMethod === "bkash" || o.paymentMethod === "nagad") && o.paymentStatus === "pending";

            return (
              <div key={o._id} className="overflow-hidden rounded-2xl border border-brand-100 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-4 p-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-brand-700">{o.orderNumber}</span>
                      <span
                        className={`rounded px-2 py-0.5 text-[11px] font-semibold uppercase ${
                          o.paymentMethod === "bkash"
                            ? "bg-pink-100 text-pink-700"
                            : o.paymentMethod === "nagad"
                            ? "bg-orange-100 text-orange-700"
                            : "bg-brand-50 text-brand-700"
                        }`}
                      >
                        {o.paymentMethod}
                      </span>
                      {needsVerify && (
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                          ⏳ Verify Payment
                        </span>
                      )}
                      {hasProof && o.paymentStatus === "paid" && (
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                          ✓ Approved
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-foreground/60">
                      {o.shippingAddress.fullName} · {o.shippingAddress.phone} · {o.shippingAddress.district}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="text-right">
                      <p className="text-sm font-bold text-brand-700">{formatPrice(o.total)}</p>
                      <p className="text-[11px] text-foreground/50">{o.items.length} item(s)</p>
                    </div>

                    <select
                      aria-label="Order status"
                      value={o.orderStatus}
                      onChange={(e) => handleStatusChange(o._id, { orderStatus: e.target.value as OrderStatus })}
                      className="rounded-lg border border-brand-200 bg-white px-2.5 py-1.5 text-xs font-semibold capitalize outline-none focus:border-brand-600"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          Order: {s}
                        </option>
                      ))}
                    </select>

                    <select
                      aria-label="Payment status"
                      value={o.paymentStatus}
                      onChange={(e) => handleStatusChange(o._id, { paymentStatus: e.target.value as PaymentStatus })}
                      className="rounded-lg border border-brand-200 bg-white px-2.5 py-1.5 text-xs font-semibold capitalize outline-none focus:border-brand-600"
                    >
                      {PAYMENT_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          Pay: {s}
                        </option>
                      ))}
                    </select>

                    <button
                      onClick={() => setExpanded(isOpen ? null : o._id)}
                      className="rounded-lg border border-brand-200 px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-50"
                    >
                      {isOpen ? "Hide" : hasProof ? "Check Proof" : "Details"}
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="space-y-4 border-t border-brand-100 bg-brand-50/40 p-4 text-xs">
                    {/* Payment Proof Verification Card (bKash / Nagad) */}
                    {(o.paymentMethod === "bkash" || o.paymentMethod === "nagad" || hasProof) && (
                      <div className="rounded-xl border border-brand-200 bg-white p-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <p className="font-semibold uppercase tracking-wider text-brand-700">
                            💳 {o.paymentMethod.toUpperCase()} Payment Proof
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {o.paymentStatus !== "paid" && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleStatusChange(
                                    o._id,
                                    {
                                      paymentStatus: "paid",
                                      orderStatus: o.orderStatus === "pending" ? "confirmed" : o.orderStatus,
                                    },
                                    "Payment approved & order confirmed!"
                                  )
                                }
                                className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                              >
                                ✓ Approve Payment &amp; Confirm
                              </button>
                            )}
                            {o.paymentStatus !== "failed" && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleStatusChange(o._id, { paymentStatus: "failed" }, "Payment marked as failed")
                                }
                                className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                              >
                                ✕ Reject Payment
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="mt-3 flex flex-wrap items-start gap-5">
                          <div className="space-y-1">
                            <p>
                              <span className="text-foreground/60">Sender Number:</span>{" "}
                              <b className="font-mono">{o.paymentProof?.senderNumber || "Not provided"}</b>
                            </p>
                            <p>
                              <span className="text-foreground/60">Transaction ID:</span>{" "}
                              <b className="rounded bg-brand-50 px-2 py-0.5 font-mono text-brand-700">
                                {o.paymentProof?.transactionId || "Not provided"}
                              </b>
                            </p>
                            <p>
                              <span className="text-foreground/60">Payment Status:</span>{" "}
                              <b className="capitalize">{o.paymentStatus}</b>
                            </p>
                          </div>

                          {o.paymentProof?.screenshot?.url && (
                            <button
                              type="button"
                              onClick={() => setProofPreview(o.paymentProof!.screenshot!.url)}
                              className="group relative h-24 w-24 overflow-hidden rounded-xl border border-brand-200 bg-brand-50"
                            >
                              <Image
                                src={o.paymentProof.screenshot.url}
                                alt="Payment screenshot"
                                fill
                                sizes="96px"
                                className="object-cover transition group-hover:scale-105"
                              />
                              <span className="absolute inset-x-0 bottom-0 bg-black/60 py-0.5 text-[10px] font-semibold text-white">
                                View Full
                              </span>
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <p className="font-semibold uppercase tracking-wider text-brand-700">Items</p>
                        <ul className="mt-2 space-y-1.5">
                          {o.items.map((it, idx) => (
                            <li key={idx} className="flex justify-between rounded-lg bg-white px-3 py-2">
                              <span>
                                <b>{it.name}</b> × {it.quantity}
                                {it.size ? ` · Size: ${it.size}` : ""}
                                {it.color ? ` · Color: ${it.color}` : ""}
                              </span>
                              <span className="font-semibold">{formatPrice(it.price * it.quantity)}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="space-y-2">
                        <p className="font-semibold uppercase tracking-wider text-brand-700">Shipping Address</p>
                        <div className="rounded-lg bg-white p-3 leading-relaxed">
                          <p className="font-semibold">{o.shippingAddress.fullName}</p>
                          <p>{o.shippingAddress.phone}</p>
                          <p>
                            {o.shippingAddress.addressLine}, {o.shippingAddress.area}, {o.shippingAddress.district},{" "}
                            {o.shippingAddress.division}
                          </p>
                          <div className="mt-2 flex justify-between border-t border-brand-50 pt-2">
                            <span>Subtotal: {formatPrice(o.subtotal)}</span>
                            <span>Shipping: {formatPrice(o.shippingFee)}</span>
                            <span className="font-bold text-brand-700">Total: {formatPrice(o.total)}</span>
                          </div>
                        </div>
                        <div className="flex justify-end">
                          <button
                            onClick={() => handleDelete(o)}
                            className="rounded-lg border border-red-200 bg-white px-3 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                          >
                            Delete Order
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
