"use client";

import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { getAdminOrderById, getSiteSettings } from "@/services/admin.service";
import type { Order, SiteSettings } from "@/types";
import { formatPrice } from "@/lib/format";
import {
  COURIER_LABELS,
  codCollectAmount,
  formatCourierDispatchText,
  fullAddressString,
} from "@/lib/courier";
import { CheckIcon, PrinterIcon } from "@/components/ui/Icons";

function InvoiceContent() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const initialMode = searchParams.get("mode") === "label" ? "label" : "invoice";

  const [mode, setMode] = useState<"invoice" | "label">(initialMode);
  const [order, setOrder] = useState<Order | null>(null);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!params?.id) return;
    let active = true;
    Promise.all([getAdminOrderById(params.id), getSiteSettings()])
      .then(([oRes, sRes]) => {
        if (!active) return;
        setOrder(oRes.data);
        setSettings(sRes.data);
      })
      .catch((e) => {
        if (active) setError(e instanceof Error ? e.message : "Could not load order");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [params?.id]);

  if (loading) {
    return <div className="h-96 animate-pulse rounded-2xl bg-white" />;
  }

  if (error || !order) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        {error || "Order not found."}
      </div>
    );
  }

  const codDue = codCollectAmount(order);
  const courierName = COURIER_LABELS[order.courier?.provider || ""] || "Standard Delivery";
  const storeName = settings?.storeName || "Mahera Fashion";
  const storePhone = settings?.contact?.phone || "+880 1700-000000";
  const storeEmail = settings?.contact?.email || "support@maherafashion.com";
  const storeAddress = settings?.contact?.address || "Dhaka, Bangladesh";
  const orderDate = new Date(order.createdAt).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const handleCopy = () => {
    navigator.clipboard?.writeText(formatCourierDispatchText(order)).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-5">
      {/* Action Toolbar (Hidden when printing) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-100 bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/orders"
            className="rounded-xl border border-brand-200 px-3.5 py-2 text-xs font-semibold text-brand-700 hover:bg-brand-50"
          >
            ← Back to Orders
          </Link>

          <div className="flex rounded-xl bg-brand-50 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setMode("invoice")}
              className={`rounded-lg px-3.5 py-1.5 transition ${
                mode === "invoice" ? "bg-brand-700 text-white" : "text-brand-700"
              }`}
            >
              A4 Customer Invoice
            </button>
            <button
              type="button"
              onClick={() => setMode("label")}
              className={`rounded-lg px-3.5 py-1.5 transition ${
                mode === "label" ? "bg-brand-700 text-white" : "text-brand-700"
              }`}
            >
              Courier Parcel Slip (4×6)
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-xl border border-brand-200 px-4 py-2 text-xs font-semibold text-brand-700 hover:bg-brand-50"
          >
            {copied ? (
              <>
                <CheckIcon width={14} height={14} />
                Copied Dispatch Info
              </>
            ) : (
              "Copy Courier Details"
            )}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-700 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-brand-600"
          >
            <PrinterIcon width={15} height={15} />
            Print {mode === "invoice" ? "Invoice" : "Courier Label"}
          </button>
        </div>
      </div>

      {/* ================= MODE 1: A4 CUSTOMER INVOICE ================= */}
      {mode === "invoice" && (
        <div className="print-sheet mx-auto max-w-3xl rounded-2xl border border-brand-100 bg-white p-5 text-sm text-foreground shadow-sm sm:p-10">
          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-brand-700 pb-6">
            <div className="flex items-center gap-3">
              <Image
                src="/brandlogo.jpg"
                alt={storeName}
                width={56}
                height={56}
                className="h-12 w-12 shrink-0 rounded-full border border-brand-200 sm:h-14 sm:w-14"
              />
              <div className="min-w-0">
                <h1 className="font-serif text-2xl font-semibold text-brand-700 sm:text-3xl">{storeName}</h1>
                <p className="text-xs text-foreground/65">{storeAddress}</p>
                <p className="break-all text-xs text-foreground/65">
                  {storePhone} · {storeEmail}
                </p>
              </div>
            </div>

            <div className="sm:text-right">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">Invoice</p>
              <p className="mt-1 font-mono text-lg font-bold text-brand-700">{order.orderNumber}</p>
              <p className="text-xs text-foreground/60">Date: {orderDate}</p>
              <span
                className={`mt-2 inline-block rounded-full px-3 py-0.5 text-[11px] font-bold uppercase ${
                  order.paymentStatus === "paid"
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {order.paymentStatus === "paid" ? "PAID" : `COD · ${formatPrice(codDue)}`}
              </span>
            </div>
          </div>

          {/* Customer & Courier Info */}
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-brand-700">Bill &amp; Ship To</p>
              <p className="mt-1.5 font-semibold text-foreground">{order.shippingAddress.fullName}</p>
              <p className="text-xs text-foreground/80">Phone: {order.shippingAddress.phone}</p>
              <p className="mt-0.5 text-xs text-foreground/75">{fullAddressString(order.shippingAddress)}</p>
            </div>

            <div className="sm:text-right">
              <p className="text-[11px] font-bold uppercase tracking-wider text-brand-700">Delivery &amp; Payment</p>
              <p className="mt-1.5 text-xs">
                Courier: <b>{courierName}</b>
              </p>
              {order.courier?.consignmentId && (
                <p className="text-xs">
                  Consignment ID: <b className="font-mono">{order.courier.consignmentId}</b>
                </p>
              )}
              {order.courier?.trackingCode && (
                <p className="text-xs">
                  Tracking Code: <b className="font-mono">{order.courier.trackingCode}</b>
                </p>
              )}
              <p className="mt-0.5 text-xs">
                Payment: <b className="uppercase">{order.paymentMethod}</b> ({order.paymentStatus})
              </p>
              {order.paymentProof?.transactionId && (
                <p className="text-xs">
                  TrxID: <b className="font-mono">{order.paymentProof.transactionId}</b>
                </p>
              )}
            </div>
          </div>

          {/* Items Table */}
          <div className="mt-6 overflow-x-auto sm:mt-8">
            <table className="w-full min-w-[460px] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-y border-brand-200 bg-brand-50/70 text-[11px] uppercase tracking-wider text-brand-700">
                  <th className="px-3 py-2.5">#</th>
                  <th className="px-3 py-2.5">Item</th>
                  <th className="px-3 py-2.5 text-center">Qty</th>
                  <th className="px-3 py-2.5 text-right">Unit Price</th>
                  <th className="px-3 py-2.5 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-100">
                {order.items.map((it, idx) => (
                  <tr key={idx}>
                    <td className="px-3 py-3 text-foreground/60">{idx + 1}</td>
                    <td className="px-3 py-3">
                      <p className="font-medium text-foreground">{it.name}</p>
                      {(it.size || it.color) && (
                        <p className="text-[11px] text-foreground/60">
                          {[it.size && `Size: ${it.size}`, it.color && `Color: ${it.color}`].filter(Boolean).join(" · ")}
                        </p>
                      )}
                    </td>
                    <td className="px-3 py-3 text-center font-medium">{it.quantity}</td>
                    <td className="px-3 py-3 text-right">{formatPrice(it.price)}</td>
                    <td className="px-3 py-3 text-right font-semibold text-brand-700">
                      {formatPrice(it.price * it.quantity)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="mt-6 flex justify-end">
            <div className="w-full max-w-xs space-y-2 text-sm">
              <div className="flex justify-between text-foreground/75">
                <span>Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-foreground/75">
                <span>Delivery Charge</span>
                <span>{order.shippingFee === 0 ? "FREE" : formatPrice(order.shippingFee)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount</span>
                  <span>-{formatPrice(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t-2 border-brand-700 pt-2 text-base font-bold text-brand-700">
                <span>Grand Total</span>
                <span>{formatPrice(order.total)}</span>
              </div>
              <div className="flex justify-between rounded-lg bg-brand-50 px-3 py-2 text-xs font-bold text-brand-700">
                <span>Cash to Collect (COD)</span>
                <span>{codDue === 0 ? "৳0 (PAID)" : formatPrice(codDue)}</span>
              </div>
            </div>
          </div>

          {(order.note || order.courier?.note) && (
            <div className="mt-6 rounded-xl bg-brand-50/60 p-3 text-xs text-foreground/75">
              <b>Note:</b> {order.courier?.note || order.note}
            </div>
          )}

          {/* Footer */}
          <div className="mt-10 flex flex-wrap items-end justify-between gap-4 border-t border-brand-100 pt-5 text-[11px] text-foreground/60">
            <div>
              <p className="font-semibold text-brand-700">Thank you for shopping with {storeName}.</p>
              <p>7-day easy exchange policy applies on unused items with original packaging.</p>
            </div>
            <div className="text-right">
              <div className="mb-1 w-32 border-b border-foreground/30" />
              <p>Authorized Signature</p>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODE 2: 4×6 COURIER PARCEL SLIP (STEADFAST / PATHAO / SUNDARBAN) ================= */}
      {mode === "label" && (
        <div className="print-sheet mx-auto w-full max-w-[420px] rounded-xl border-2 border-black bg-white p-5 text-black shadow-sm">
          {/* Courier Banner */}
          <div className="flex items-center justify-between border-b-2 border-black pb-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest">Dispatch Partner</p>
              <h2 className="text-xl font-black uppercase tracking-tight">{courierName}</h2>
            </div>
            <div className="text-right">
              <p className="font-serif text-base font-bold">{storeName}</p>
              <p className="text-[10px]">{storePhone}</p>
            </div>
          </div>

          {/* COD / Prepaid Callout */}
          <div className="mt-3 flex items-center justify-between border-2 border-black bg-neutral-100 px-3 py-2.5">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider">
                {codDue === 0 ? "Payment Status" : "Cash on Delivery"}
              </p>
              <p className="text-2xl font-black leading-none">
                {codDue === 0 ? "PREPAID · ৳0" : `COD ${formatPrice(codDue)}`}
              </p>
            </div>
            <div className="text-right text-[11px]">
              <p className="font-bold">Invoice</p>
              <p className="font-mono font-bold">{order.orderNumber}</p>
            </div>
          </div>

          {/* Consignment / Tracking */}
          {(order.courier?.consignmentId || order.courier?.trackingCode) && (
            <div className="mt-3 grid grid-cols-2 gap-2 border-b border-black/40 pb-2.5 text-xs">
              <div>
                <p className="text-[10px] uppercase">Consignment ID</p>
                <p className="font-mono font-bold">{order.courier.consignmentId || "—"}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase">Tracking Code</p>
                <p className="font-mono font-bold">{order.courier.trackingCode || "—"}</p>
              </div>
            </div>
          )}

          {/* Recipient Details (Big & Clear for Rider) */}
          <div className="mt-3 border-b-2 border-black pb-3">
            <p className="text-[10px] font-bold uppercase tracking-wider">Deliver To (Recipient)</p>
            <p className="mt-1 text-lg font-extrabold leading-snug">{order.shippingAddress.fullName}</p>
            <p className="font-mono text-base font-bold">Tel: {order.shippingAddress.phone}</p>
            <p className="mt-1 text-xs leading-relaxed">{fullAddressString(order.shippingAddress)}</p>
          </div>

          {/* Parcel Contents */}
          <div className="mt-3 border-b border-black/40 pb-3 text-xs">
            <p className="text-[10px] font-bold uppercase tracking-wider">
              Items ({order.items.reduce((s, i) => s + i.quantity, 0)} pcs)
            </p>
            <ul className="mt-1 space-y-0.5">
              {order.items.map((it, idx) => (
                <li key={idx} className="flex justify-between">
                  <span className="truncate pr-2">
                    {it.name}
                    {it.size ? ` (${it.size})` : ""} × {it.quantity}
                  </span>
                  <span className="shrink-0 font-semibold">{formatPrice(it.price * it.quantity)}</span>
                </li>
              ))}
            </ul>
            {(order.courier?.note || order.note) && (
              <p className="mt-2 border-t border-dashed border-black/40 pt-1.5 text-[11px]">
                <b>Instruction:</b> {order.courier?.note || order.note}
              </p>
            )}
          </div>

          {/* Sender + Barcode-style Reference */}
          <div className="mt-3 flex items-end justify-between text-[10px]">
            <div>
              <p className="font-bold uppercase">From (Merchant)</p>
              <p className="font-semibold">{storeName}</p>
              <p>{storeAddress}</p>
              <p>{storePhone}</p>
            </div>
            <div className="text-right">
              <p className="font-mono text-xs font-bold tracking-widest">{order.orderNumber}</p>
              <p>{orderDate}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminInvoicePage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-white" />}>
      <InvoiceContent />
    </Suspense>
  );
}
