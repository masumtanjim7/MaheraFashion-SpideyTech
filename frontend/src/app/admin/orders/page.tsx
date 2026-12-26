"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { CourierInfo, CourierProvider, Order, OrderStatus, PaymentStatus } from "@/types";
import { deleteOrder, getAdminOrders, updateOrder } from "@/services/admin.service";
import { formatPrice } from "@/lib/format";
import { COURIER_LABELS, COURIER_OPTIONS, downloadCourierCsv } from "@/lib/courier";
import {
  CheckIcon,
  ClockIcon,
  CloseIcon,
  CreditCardIcon,
  DownloadIcon,
  PrinterIcon,
  TruckIcon,
} from "@/components/ui/Icons";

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
  const [courierDrafts, setCourierDrafts] = useState<Record<string, CourierInfo>>({});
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
    patch: { orderStatus?: OrderStatus; paymentStatus?: PaymentStatus; courier?: CourierInfo },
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
    if (!confirm(`Delete order ${o.orderNumber}?`)) return;
    try {
      await deleteOrder(o._id);
      setOrders((prev) => prev.filter((x) => x._id !== o._id));
      showToast("ok", "Order deleted");
    } catch (e) {
      showToast("err", e instanceof Error ? e.message : "Delete failed");
    }
  };

  const getDraft = (o: Order): CourierInfo =>
    courierDrafts[o._id] ?? {
      provider: o.courier?.provider || "",
      consignmentId: o.courier?.consignmentId || "",
      trackingCode: o.courier?.trackingCode || "",
      note: o.courier?.note || "",
    };

  const setDraftField = (o: Order, field: keyof CourierInfo, value: string) => {
    const cur = getDraft(o);
    setCourierDrafts((prev) => ({ ...prev, [o._id]: { ...cur, [field]: value } }));
  };

  return (
    <div className="space-y-5">
      {toast && (
        <div
          className={`fixed inset-x-4 bottom-24 z-50 rounded-xl px-4 py-3 text-center text-sm font-medium text-white shadow-lg sm:inset-x-auto sm:right-5 sm:text-left lg:bottom-5 ${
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
              aria-label="Close preview"
              className="absolute right-2 top-2 grid h-9 w-9 place-items-center rounded-full bg-white text-brand-900 shadow-lg"
            >
              <CloseIcon width={16} height={16} />
            </button>
          </div>
        </div>
      )}

      {/* Filters + Courier CSV Export */}
      <div className="glass-surface flex flex-col gap-3 rounded-2xl p-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:p-4">
        <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar sm:flex-wrap">
          <button
            onClick={() => setStatusFilter("")}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              !statusFilter ? "bg-brand-700 text-white" : "bg-white/80 text-brand-700 hover:bg-white"
            }`}
          >
            All
          </button>
          {ORDER_STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold capitalize transition ${
                statusFilter === s ? "bg-brand-700 text-white" : "bg-white/80 text-brand-700 hover:bg-white"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="flex w-full items-center gap-2 sm:w-auto">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order #, name, phone..."
            className="min-w-0 flex-1 rounded-xl border border-brand-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-brand-600 sm:w-56 sm:flex-none"
          />
          {orders.length > 0 && (
            <button
              type="button"
              onClick={() => downloadCourierCsv(orders)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-3 py-2 text-xs font-semibold text-brand-700 hover:bg-brand-100 sm:px-3.5"
              title="Export visible orders for Steadfast / Pathao / Sundarban bulk upload"
            >
              <DownloadIcon width={14} height={14} />
              Courier CSV
            </button>
          )}
        </div>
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
            const draft = getDraft(o);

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
                      {o.courier?.provider && (
                        <span className="inline-flex items-center gap-1 rounded bg-sky-50 px-2 py-0.5 text-[10px] font-bold uppercase text-sky-800">
                          <TruckIcon width={11} height={11} />
                          {o.courier.provider}
                        </span>
                      )}
                      {needsVerify && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                          <ClockIcon width={11} height={11} />
                          Verify Payment
                        </span>
                      )}
                      {hasProof && o.paymentStatus === "paid" && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                          <CheckIcon width={11} height={11} />
                          Approved
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-foreground/60">
                      {o.shippingAddress.fullName} · {o.shippingAddress.phone} · {o.shippingAddress.district}
                    </p>
                  </div>

                  <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-2">
                    <div className="flex items-center justify-between border-t border-brand-50 pt-2 sm:mr-1 sm:block sm:border-0 sm:pt-0 sm:text-right">
                      <p className="text-[11px] text-foreground/50 sm:hidden">{o.items.length} item(s)</p>
                      <p className="text-sm font-bold text-brand-700">{formatPrice(o.total)}</p>
                      <p className="hidden text-[11px] text-foreground/50 sm:block">{o.items.length} item(s)</p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 sm:contents">
                      <select
                        aria-label="Order status"
                        value={o.orderStatus}
                        onChange={(e) => handleStatusChange(o._id, { orderStatus: e.target.value as OrderStatus })}
                        className="w-full rounded-lg border border-brand-200 bg-white px-2.5 py-1.5 text-xs font-semibold capitalize outline-none focus:border-brand-600 sm:w-auto"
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
                        className="w-full rounded-lg border border-brand-200 bg-white px-2.5 py-1.5 text-xs font-semibold capitalize outline-none focus:border-brand-600 sm:w-auto"
                      >
                        {PAYMENT_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            Pay: {s}
                          </option>
                        ))}
                      </select>

                      <Link
                        href={`/admin/orders/${o._id}/invoice`}
                        className="inline-flex items-center justify-center gap-1 rounded-lg bg-brand-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-600"
                        title="Print A4 Invoice or 4x6 Courier Parcel Label"
                      >
                        <PrinterIcon width={13} height={13} />
                        Invoice
                      </Link>

                      <button
                        onClick={() => setExpanded(isOpen ? null : o._id)}
                        className="rounded-lg border border-brand-200 px-3 py-1.5 text-center text-xs font-semibold text-brand-700 hover:bg-brand-50"
                      >
                        {isOpen ? "Hide" : hasProof ? "Check Proof" : "Details"}
                      </button>
                    </div>
                  </div>
                </div>

                {isOpen && (
                  <div className="space-y-4 border-t border-brand-100 bg-brand-50/40 p-4 text-xs">
                    {/* Courier Dispatch Card (Steadfast / Pathao / Sundarban) */}
                    <div className="rounded-xl border border-brand-200 bg-white p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-brand-700">
                          <TruckIcon width={15} height={15} />
                          Courier Dispatch ({COURIER_LABELS[o.courier?.provider || ""]})
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <Link
                            href={`/admin/orders/${o._id}/invoice?mode=label`}
                            className="inline-flex items-center gap-1 rounded-lg border border-brand-200 px-3 py-1 text-xs font-semibold text-brand-700 hover:bg-brand-50"
                          >
                            <PrinterIcon width={13} height={13} />
                            Print 4×6 Courier Label
                          </Link>
                        </div>
                      </div>

                      <div className="mt-3 grid gap-2.5 sm:grid-cols-4">
                        <select
                          aria-label="Courier partner"
                          value={draft.provider}
                          onChange={(e) => setDraftField(o, "provider", e.target.value as CourierProvider)}
                          className="rounded-lg border border-brand-200 bg-white px-2.5 py-2 text-xs font-medium outline-none focus:border-brand-600"
                        >
                          {COURIER_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        <input
                          value={draft.consignmentId || ""}
                          onChange={(e) => setDraftField(o, "consignmentId", e.target.value)}
                          placeholder="Consignment ID"
                          className="rounded-lg border border-brand-200 px-3 py-2 text-xs outline-none focus:border-brand-600"
                        />
                        <input
                          value={draft.trackingCode || ""}
                          onChange={(e) => setDraftField(o, "trackingCode", e.target.value)}
                          placeholder="Courier Tracking Code"
                          className="rounded-lg border border-brand-200 px-3 py-2 text-xs outline-none focus:border-brand-600"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            handleStatusChange(
                              o._id,
                              {
                                courier: draft,
                                orderStatus:
                                  draft.provider && (o.orderStatus === "pending" || o.orderStatus === "confirmed")
                                    ? "processing"
                                    : o.orderStatus,
                              },
                              "Courier dispatch info saved"
                            )
                          }
                          className="rounded-lg bg-brand-700 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-600"
                        >
                          Save Courier Info
                        </button>
                      </div>
                    </div>

                    {/* Payment Proof Verification Card (bKash / Nagad) */}
                    {(o.paymentMethod === "bkash" || o.paymentMethod === "nagad" || hasProof) && (
                      <div className="rounded-xl border border-brand-200 bg-white p-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <p className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-brand-700">
                            <CreditCardIcon width={15} height={15} />
                            {o.paymentMethod.toUpperCase()} Payment Proof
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
                                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                              >
                                <CheckIcon width={13} height={13} />
                                Approve Payment &amp; Confirm
                              </button>
                            )}
                            {o.paymentStatus !== "failed" && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleStatusChange(o._id, { paymentStatus: "failed" }, "Payment marked as failed")
                                }
                                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                              >
                                <CloseIcon width={13} height={13} />
                                Reject Payment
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
                          <div className="mt-2 flex flex-wrap justify-between gap-x-3 gap-y-1 border-t border-brand-50 pt-2">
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
