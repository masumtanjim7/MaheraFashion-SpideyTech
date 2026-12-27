"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/store/cart";
import { useAuth } from "@/store/auth";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { trackInitiateCheckout, trackPurchase } from "@/lib/metaPixel";
import { preOptimizeFile } from "@/lib/imageClient";
import { getSiteSettings } from "@/services/admin.service";
import type { ApiResponse, Image as ImgType, Order, UploadedImage } from "@/types";
import { CameraIcon, CheckCircleIcon, ClockIcon, LinkIcon, SparklesIcon } from "@/components/ui/Icons";

interface PlaceOrderResponse extends ApiResponse<Order> {
  accountStatus?: "created" | "linked_existing" | "existing_logged_in" | "guest";
  email?: string | null;
}

const DEFAULT_PAYMENT = {
  bkashNumber: "01700-000001",
  bkashType: "Personal",
  bkashNote: "Send Money to this number and enter your Transaction ID or upload a screenshot below.",
  nagadNumber: "01800-000002",
  nagadType: "Personal",
  nagadNote: "Send Money to this number and enter your Transaction ID or upload a screenshot below.",
};

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const { user, refreshUser } = useAuth();
  const fileRef = useRef<HTMLInputElement>(null);

  const [shipping, setShipping] = useState({ insideDhaka: 60, outsideDhaka: 120, freeShippingThreshold: 5000 });
  const [paymentInfo, setPaymentInfo] = useState(DEFAULT_PAYMENT);
  const [copied, setCopied] = useState(false);

  const defaultAddr = user?.addresses?.find((a) => a.isDefault) || user?.addresses?.[0];

  const [form, setForm] = useState<{
    fullName: string | null;
    email: string | null;
    password: string;
    phone: string | null;
    division: string;
    district: string | null;
    area: string | null;
    addressLine: string | null;
    paymentMethod: "cod" | "bkash" | "nagad";
    senderNumber: string;
    transactionId: string;
    note: string;
  }>({
    fullName: null,
    email: null,
    password: "",
    phone: null,
    division: "",
    district: null,
    area: null,
    addressLine: null,
    paymentMethod: "cod",
    senderNumber: "",
    transactionId: "",
    note: "",
  });

  const [screenshot, setScreenshot] = useState<ImgType | null>(null);
  const [uploadingProof, setUploadingProof] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [placed, setPlaced] = useState<{
    order: Order;
    accountStatus?: PlaceOrderResponse["accountStatus"];
    email?: string | null;
  } | null>(null);
  const checkoutTrackedRef = useRef(false);

  useEffect(() => {
    if (checkoutTrackedRef.current || !items.length) return;
    checkoutTrackedRef.current = true;
    trackInitiateCheckout({
      ids: items.map((i) => i.productId),
      value: subtotal,
      numItems: items.reduce((sum, i) => sum + i.quantity, 0),
    });
  }, [items, subtotal]);

  useEffect(() => {
    getSiteSettings()
      .then((res) => {
        if (res.data?.shipping) setShipping(res.data.shipping);
        if (res.data?.payment) setPaymentInfo({ ...DEFAULT_PAYMENT, ...res.data.payment });
      })
      .catch(() => {});
  }, []);

  const fullNameVal = form.fullName ?? defaultAddr?.fullName ?? user?.name ?? "";
  const emailVal = form.email ?? user?.email ?? "";
  const phoneVal = form.phone ?? defaultAddr?.phone ?? user?.phone ?? "";
  const districtVal = form.district ?? defaultAddr?.district ?? "";
  const areaVal = form.area ?? defaultAddr?.area ?? "";
  const addressLineVal = form.addressLine ?? defaultAddr?.addressLine ?? "";

  const isDhaka = !districtVal.trim() || districtVal.toLowerCase().includes("dhaka");
  const isFree = shipping.freeShippingThreshold > 0 && subtotal >= shipping.freeShippingThreshold;
  const deliveryFee = isFree ? 0 : isDhaka ? shipping.insideDhaka : shipping.outsideDhaka;
  const total = subtotal + deliveryFee;

  const isMfs = form.paymentMethod === "bkash" || form.paymentMethod === "nagad";
  const activeNumber = form.paymentMethod === "bkash" ? paymentInfo.bkashNumber : paymentInfo.nagadNumber;
  const activeType = form.paymentMethod === "bkash" ? paymentInfo.bkashType : paymentInfo.nagadType;
  const activeNote = form.paymentMethod === "bkash" ? paymentInfo.bkashNote : paymentInfo.nagadNote;

  const copyNumber = () => {
    navigator.clipboard?.writeText(activeNumber.replace(/\D/g, "")).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleScreenshotUpload = async (file: File | undefined) => {
    if (!file) return;
    setError("");
    setUploadingProof(true);
    try {
      const { file: optFile } = await preOptimizeFile(file, 1400);
      const fd = new FormData();
      fd.append("image", optFile);
      const res = await api<ApiResponse<UploadedImage>>("/upload/payment-proof", { method: "POST", body: fd });
      setScreenshot({ url: res.data.url, publicId: res.data.publicId });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Screenshot upload failed");
    } finally {
      setUploadingProof(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (isMfs && !form.transactionId.trim() && !screenshot) {
      setError(`Please enter your ${form.paymentMethod.toUpperCase()} Transaction ID or upload payment screenshot.`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await api<PlaceOrderResponse>("/orders", {
        method: "POST",
        body: {
          email: emailVal.trim(),
          password: !user && form.password ? form.password : undefined,
          items: items.map((i) => ({
            product: i.productId,
            name: i.name,
            quantity: i.quantity,
            size: i.size,
            color: i.color,
          })),
          shippingAddress: {
            fullName: fullNameVal.trim(),
            phone: phoneVal.trim(),
            division: form.division,
            district: districtVal.trim(),
            area: areaVal.trim(),
            addressLine: addressLineVal.trim(),
          },
          paymentMethod: form.paymentMethod,
          paymentProof: isMfs
            ? {
                senderNumber: form.senderNumber.trim(),
                transactionId: form.transactionId.trim(),
                screenshot,
              }
            : undefined,
          note: form.note,
        },
      });
      setPlaced({ order: res.data, accountStatus: res.accountStatus, email: res.email });
      trackPurchase({
        orderId: res.data.orderNumber,
        ids: items.map((i) => i.productId),
        value: res.data.total,
        numItems: items.reduce((sum, i) => sum + i.quantity, 0),
        email: emailVal.trim(),
        phone: phoneVal.trim(),
      });
      clearCart();
      if (res.accountStatus === "created") {
        refreshUser();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Order failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (placed) {
    const { order, accountStatus, email } = placed;
    return (
      <div className="mx-auto max-w-xl px-4 py-14 text-center sm:px-6">
        <div className="glass-surface space-y-5 rounded-3xl p-7 sm:p-9">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-emerald-100 text-emerald-700">
            <CheckCircleIcon width={28} height={28} />
          </div>
          <div>
            <h1 className="font-serif text-3xl font-semibold text-brand-700">Order Confirmed</h1>
            <p className="mt-1.5 text-sm text-foreground/70">
              Thank you, <b>{order.shippingAddress.fullName}</b>. A confirmation email has been sent to{" "}
              {email ? <b>{email}</b> : "your email address"}.
            </p>
          </div>

          <div className="rounded-2xl bg-brand-50/90 p-4 text-sm">
            <p className="text-xs text-foreground/60">Order Number</p>
            <p className="font-mono text-xl font-bold text-brand-700">{order.orderNumber}</p>
            <p className="mt-1 text-xs text-foreground/75">
              Total: <b>{formatPrice(order.total)}</b> ({order.paymentMethod.toUpperCase()})
            </p>
            {(order.paymentMethod === "bkash" || order.paymentMethod === "nagad") && (
              <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-medium text-amber-800">
                <ClockIcon width={13} height={13} />
                Our team will verify and approve your {order.paymentMethod.toUpperCase()} payment shortly.
              </p>
            )}
          </div>

          {accountStatus === "created" && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-left text-xs text-emerald-900">
              <p className="flex items-center gap-1.5 font-semibold">
                <SparklesIcon width={14} height={14} />
                Your Account Has Been Created &amp; Signed In
              </p>
              <p className="mt-1 leading-relaxed">
                Your login details have been emailed to <b>{email}</b>. You can now visit{" "}
                <Link href="/account" className="font-bold underline">
                  My Account
                </Link>{" "}
                anytime to view and track your orders.
              </p>
            </div>
          )}

          {accountStatus === "linked_existing" && (
            <div className="rounded-2xl border border-brand-200 bg-brand-50/70 p-4 text-left text-xs text-brand-800">
              <p className="flex items-center gap-1.5 font-semibold">
                <LinkIcon width={14} height={14} />
                Order linked to your existing account ({email})
              </p>
              <p className="mt-1">
                <Link href="/login?next=/account" className="font-bold underline">
                  Sign in
                </Link>{" "}
                to view your full order history.
              </p>
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href={`/track-order?order=${encodeURIComponent(order.orderNumber)}&phone=${encodeURIComponent(
                order.shippingAddress.phone
              )}`}
              className="rounded-full bg-brand-700 px-7 py-3 text-sm font-semibold text-white hover:bg-brand-600"
            >
              Track Order
            </Link>
            <Link
              href="/account"
              className="glass-pill rounded-full px-7 py-3 text-sm font-semibold text-brand-700 hover:bg-white"
            >
              My Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="glass-surface rounded-3xl p-10">
          <h1 className="font-serif text-3xl font-semibold text-brand-700">Cart is empty</h1>
          <Link
            href="/products"
            className="mt-6 inline-block rounded-full bg-brand-700 px-7 py-3 text-sm font-semibold text-white"
          >
            Shop Now
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-serif text-3xl font-semibold text-brand-700 sm:text-4xl">Checkout</h1>
        {!user && (
          <p className="text-xs text-foreground/70">
            Already have an account?{" "}
            <Link href="/login?next=/checkout" className="font-semibold text-brand-700 underline">
              Sign in for faster checkout
            </Link>
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="glass-surface space-y-5 rounded-3xl p-5 sm:p-6">
          <h2 className="font-serif text-2xl font-semibold text-brand-700">Shipping &amp; Payment Info</h2>
          {error && <p className="rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700">{error}</p>}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-foreground/70">Full Name *</label>
              <input
                required
                value={fullNameVal}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="Full name"
                className="w-full rounded-xl border border-white/80 bg-white/80 px-3.5 py-2.5 text-sm outline-none focus:border-brand-600 focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-foreground/70">Phone Number *</label>
              <input
                required
                value={phoneVal}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="Phone number"
                className="w-full rounded-xl border border-white/80 bg-white/80 px-3.5 py-2.5 text-sm outline-none focus:border-brand-600 focus:bg-white"
              />
            </div>

            <div className={!user ? "" : "sm:col-span-2"}>
              <label className="mb-1 block text-xs font-semibold text-foreground/70">
                Email Address * {!user && <span className="font-normal text-gold-600">(Creates account automatically)</span>}
              </label>
              <input
                type="email"
                required
                disabled={Boolean(user)}
                value={emailVal}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="Email address"
                className="w-full rounded-xl border border-white/80 bg-white/80 px-3.5 py-2.5 text-sm outline-none focus:border-brand-600 focus:bg-white disabled:opacity-60"
              />
            </div>

            {!user && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground/70">
                  Set Password <span className="font-normal text-foreground/50">(Optional · min 6 chars)</span>
                </label>
                <input
                  type="password"
                  minLength={6}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Password (optional)"
                  className="w-full rounded-xl border border-white/80 bg-white/80 px-3.5 py-2.5 text-sm outline-none focus:border-brand-600 focus:bg-white"
                />
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-foreground/70">District *</label>
              <input
                required
                value={districtVal}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
                placeholder="District"
                className="w-full rounded-xl border border-white/80 bg-white/80 px-3.5 py-2.5 text-sm outline-none focus:border-brand-600 focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-foreground/70">Area / Thana</label>
              <input
                value={areaVal}
                onChange={(e) => setForm({ ...form, area: e.target.value })}
                placeholder="Area or Thana"
                className="w-full rounded-xl border border-white/80 bg-white/80 px-3.5 py-2.5 text-sm outline-none focus:border-brand-600 focus:bg-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-foreground/70">Full Address *</label>
              <input
                required
                value={addressLineVal}
                onChange={(e) => setForm({ ...form, addressLine: e.target.value })}
                placeholder="Full street address"
                className="w-full rounded-xl border border-white/80 bg-white/80 px-3.5 py-2.5 text-sm outline-none focus:border-brand-600 focus:bg-white"
              />
            </div>

            {/* Payment Method */}
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-foreground/70">Payment Method</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: "cod", label: "Cash on Delivery" },
                  { id: "bkash", label: "bKash" },
                  { id: "nagad", label: "Nagad" },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setForm({ ...form, paymentMethod: m.id as "cod" | "bkash" | "nagad" })}
                    className={`rounded-xl border px-2 py-2.5 text-[11px] font-semibold leading-tight transition sm:px-3 sm:text-xs ${
                      form.paymentMethod === m.id
                        ? "border-brand-700 bg-brand-700 text-white shadow-sm"
                        : "border-white/80 bg-white/75 text-foreground/75 hover:bg-white"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* bKash / Nagad Payment Proof Panel */}
            {isMfs && (
              <div
                className={`space-y-4 rounded-2xl border p-4 sm:col-span-2 ${
                  form.paymentMethod === "bkash"
                    ? "border-pink-200 bg-pink-50/70"
                    : "border-orange-200 bg-orange-50/70"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p
                      className={`text-sm font-bold ${
                        form.paymentMethod === "bkash" ? "text-pink-700" : "text-orange-700"
                      }`}
                    >
                      {form.paymentMethod === "bkash" ? "bKash" : "Nagad"} ({activeType})
                    </p>
                    <p className="text-xs text-foreground/70">{activeNote}</p>
                  </div>
                  <div className="flex w-full items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 shadow-xs sm:w-auto sm:justify-start sm:py-1.5">
                    <span className="font-mono text-sm font-bold text-brand-700">{activeNumber}</span>
                    <button
                      type="button"
                      onClick={copyNumber}
                      className="shrink-0 rounded-lg bg-brand-700 px-3 py-1 text-[11px] font-semibold text-white hover:bg-brand-600 sm:px-2.5 sm:text-[10px]"
                    >
                      {copied ? "Copied!" : "Copy"}
                    </button>
                  </div>
                </div>

                <p className="text-xs font-medium text-foreground/75">
                  Payable Amount: <b className="text-brand-700">{formatPrice(total)}</b>
                </p>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-foreground/75">
                      Sender Number (Optional)
                    </label>
                    <input
                      value={form.senderNumber}
                      onChange={(e) => setForm({ ...form, senderNumber: e.target.value })}
                      placeholder="Sender phone number"
                      className="w-full rounded-xl border border-white bg-white px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-foreground/75">
                      Transaction ID (TrxID)
                    </label>
                    <input
                      value={form.transactionId}
                      onChange={(e) => setForm({ ...form, transactionId: e.target.value })}
                      placeholder="Transaction ID"
                      className="w-full rounded-xl border border-white bg-white px-3.5 py-2 font-mono text-sm uppercase outline-none focus:border-brand-600"
                    />
                  </div>
                </div>

                {/* Screenshot upload */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-foreground/75">
                    Payment Screenshot{" "}
                    <span className="font-normal text-foreground/55">(Provide either TrxID or a screenshot)</span>
                  </label>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleScreenshotUpload(e.target.files?.[0])}
                  />

                  {screenshot ? (
                    <div className="flex items-center gap-3 rounded-xl bg-white p-2.5">
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-brand-100">
                        <Image src={screenshot.url} alt="Payment proof" fill sizes="64px" className="object-cover" />
                      </div>
                      <div className="flex-1 text-xs">
                        <p className="flex items-center gap-1 font-semibold text-emerald-700">
                          <CheckCircleIcon width={14} height={14} />
                          Screenshot uploaded
                        </p>
                        <button
                          type="button"
                          onClick={() => setScreenshot(null)}
                          className="mt-1 text-red-600 hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={uploadingProof}
                      onClick={() => fileRef.current?.click()}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-brand-200 bg-white/80 py-3 text-xs font-semibold text-brand-700 hover:bg-white disabled:opacity-50"
                    >
                      <CameraIcon width={16} height={16} />
                      {uploadingProof ? "Uploading screenshot..." : "Upload Payment Screenshot"}
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-foreground/70">Order Note (optional)</label>
              <textarea
                rows={2}
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                placeholder="Delivery instructions or order note"
                className="w-full rounded-xl border border-white/80 bg-white/80 px-3.5 py-2 text-sm outline-none focus:border-brand-600 focus:bg-white"
              />
            </div>
          </div>

          {!user && (
            <p className="flex items-center gap-2 rounded-xl bg-brand-50/80 px-3.5 py-2.5 text-xs text-brand-700">
              <SparklesIcon width={15} height={15} className="shrink-0" />
              Placing your order automatically creates your customer account and emails your receipt.
            </p>
          )}
        </div>

        <aside className="glass-surface h-fit space-y-4 rounded-3xl p-6">
          <h2 className="font-serif text-2xl font-semibold text-brand-700">Your Order</h2>
          <div className="divide-y divide-brand-50 text-xs">
            {items.map((it) => (
              <div key={it.key} className="flex justify-between py-2.5">
                <span className="pr-2">
                  <b>{it.name}</b> × {it.quantity}
                  {it.size ? ` (${it.size})` : ""}
                </span>
                <span className="shrink-0 font-semibold">{formatPrice(it.price * it.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="space-y-2 border-t border-brand-100 pt-3 text-sm">
            <div className="flex justify-between">
              <span className="text-foreground/70">Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-foreground/70">Delivery ({isDhaka ? "Dhaka" : "Outside Dhaka"})</span>
              <span>{deliveryFee === 0 ? "FREE" : formatPrice(deliveryFee)}</span>
            </div>
            <div className="flex justify-between pt-2 text-base font-bold text-brand-700">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>
          <button
            type="submit"
            disabled={submitting || uploadingProof}
            className="w-full rounded-full bg-brand-700 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-700/20 transition hover:bg-brand-600 disabled:opacity-50"
          >
            {submitting ? "Placing Order..." : `Place Order · ${formatPrice(total)}`}
          </button>
        </aside>
      </form>
    </div>
  );
}
