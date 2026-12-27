"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/store/auth";
import {
  addAddressApi,
  deleteAddressApi,
  getMyOrdersApi,
  setDefaultAddressApi,
  updateMyProfileApi,
} from "@/services/auth.service";
import type { Order } from "@/types";
import { formatPrice } from "@/lib/format";
import { HeartIcon } from "@/components/ui/Icons";

type Tab = "orders" | "addresses" | "profile";

const STATUS_STYLE: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-sky-100 text-sky-800",
  processing: "bg-indigo-100 text-indigo-800",
  shipped: "bg-purple-100 text-purple-800",
  delivered: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-red-100 text-red-700",
};

export default function AccountPage() {
  const router = useRouter();
  const { user, loading, setUser, logout } = useAuth();
  const [tab, setTab] = useState<Tab>("orders");
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  // Profile form (null means unmodified -> fall back to user's current value)
  const [nameInput, setNameInput] = useState<string | null>(null);
  const [phoneInput, setPhoneInput] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  // Address form
  const [addrOpen, setAddrOpen] = useState(false);
  const [addr, setAddr] = useState({
    label: "",
    fullName: "",
    phone: "",
    division: "",
    district: "",
    area: "",
    addressLine: "",
    isDefault: false,
  });
  const [savingAddr, setSavingAddr] = useState(false);
  const [toast, setToast] = useState("");

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login?next=/account");
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    getMyOrdersApi()
      .then((res) => {
        if (active) setOrders(res.data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setOrdersLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const name = nameInput ?? user?.name ?? "";
  const phone = phoneInput ?? user?.phone ?? "";

  if (loading || !user) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
        <div className="glass-surface h-64 animate-pulse rounded-3xl" />
      </div>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await updateMyProfileApi({ name, phone });
      setUser({ ...user, name: res.data.name, phone: res.data.phone });
      notify("Profile updated!");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAddr(true);
    try {
      const res = await addAddressApi({
        ...addr,
        label: addr.label.trim() || "Home",
      });
      setUser({ ...user, addresses: res.data });
      setAddrOpen(false);
      setAddr({
        label: "",
        fullName: "",
        phone: "",
        division: "",
        district: "",
        area: "",
        addressLine: "",
        isDefault: false,
      });
      notify("Address saved!");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to add address");
    } finally {
      setSavingAddr(false);
    }
  };

  const handleDeleteAddress = async (id: string) => {
    const res = await deleteAddressApi(id);
    setUser({ ...user, addresses: res.data });
    notify("Address removed");
  };

  const handleDefaultAddress = async (id: string) => {
    const res = await setDefaultAddressApi(id);
    setUser({ ...user, addresses: res.data });
    notify("Default address updated");
  };

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
      {toast && (
        <div className="fixed inset-x-4 bottom-24 z-50 rounded-xl bg-brand-700 px-4 py-2.5 text-center text-xs font-semibold text-white shadow-lg sm:inset-x-auto sm:right-4 sm:text-left md:bottom-6">
          {toast}
        </div>
      )}

      {/* Profile Header */}
      <div className="glass-surface flex flex-wrap items-center justify-between gap-4 rounded-3xl p-5 sm:p-7">
        <div className="flex items-center gap-4">
          <div className="grid h-14 w-14 place-items-center rounded-full bg-brand-700 font-serif text-2xl font-semibold text-white">
            {user.name.slice(0, 1).toUpperCase()}
          </div>
          <div>
            <h1 className="font-serif text-2xl font-semibold text-brand-700 sm:text-3xl">{user.name}</h1>
            <p className="text-xs text-foreground/65">{user.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/wishlist"
            className="glass-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-brand-700 hover:bg-white"
          >
            <HeartIcon width={14} height={14} />
            Wishlist
          </Link>
          <Link
            href="/track-order"
            className="glass-pill rounded-full px-4 py-2 text-xs font-semibold text-brand-700 hover:bg-white"
          >
            Track Order
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
          >
            Log Out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="glass-surface grid grid-cols-3 gap-1.5 rounded-2xl p-1.5 sm:gap-2 sm:p-2">
        {[
          { id: "orders", label: `Orders (${orders.length})` },
          { id: "addresses", label: `Addresses (${user.addresses?.length ?? 0})` },
          { id: "profile", label: "Profile" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as Tab)}
            className={`truncate rounded-xl px-2 py-2.5 text-[11px] font-semibold transition sm:px-3 sm:text-sm ${
              tab === t.id ? "bg-brand-700 text-white shadow-sm" : "text-brand-700/75 hover:bg-white/70"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Orders Tab */}
      {tab === "orders" && (
        <div className="space-y-4">
          {ordersLoading ? (
            <div className="glass-surface h-40 animate-pulse rounded-3xl" />
          ) : !orders.length ? (
            <div className="glass-surface rounded-3xl p-10 text-center">
              <p className="font-serif text-2xl text-brand-700">No orders yet</p>
              <p className="mt-1 text-xs text-foreground/60">Explore our collection and place your first order.</p>
              <Link
                href="/products"
                className="mt-5 inline-block rounded-full bg-brand-700 px-6 py-2.5 text-xs font-semibold text-white"
              >
                Start Shopping
              </Link>
            </div>
          ) : (
            orders.map((o) => (
              <div key={o._id} className="glass-surface rounded-3xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-100 pb-3">
                  <div>
                    <p className="font-mono text-sm font-bold text-brand-700">{o.orderNumber}</p>
                    <p className="text-[11px] text-foreground/55">
                      {new Date(o.createdAt).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}{" "}
                      · {o.paymentMethod.toUpperCase()} ({o.paymentStatus})
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                        STATUS_STYLE[o.orderStatus] ?? "bg-gray-100"
                      }`}
                    >
                      {o.orderStatus}
                    </span>
                    <Link
                      href={`/track-order?order=${encodeURIComponent(o.orderNumber)}&phone=${encodeURIComponent(
                        o.shippingAddress.phone
                      )}`}
                      className="glass-pill rounded-full px-3 py-1 text-xs font-semibold text-brand-700 hover:bg-white"
                    >
                      Track →
                    </Link>
                  </div>
                </div>

                <ul className="space-y-1.5 text-xs">
                  {o.items.map((it, i) => (
                    <li key={i} className="flex justify-between">
                      <span>
                        <b>{it.name}</b> × {it.quantity}
                        {it.size ? ` · ${it.size}` : ""}
                      </span>
                      <span className="font-semibold text-brand-700">{formatPrice(it.price * it.quantity)}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex justify-between border-t border-brand-100 pt-2.5 text-sm font-bold text-brand-700">
                  <span>Total</span>
                  <span>{formatPrice(o.total)}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Addresses Tab */}
      {tab === "addresses" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setAddrOpen((o) => !o)}
              className="rounded-full bg-brand-700 px-5 py-2 text-xs font-semibold text-white hover:bg-brand-600"
            >
              {addrOpen ? "Close Form" : "+ Add New Address"}
            </button>
          </div>

          {addrOpen && (
            <form onSubmit={handleAddAddress} className="glass-surface grid gap-3 rounded-3xl p-5 sm:grid-cols-2">
              <input
                placeholder="Address label (Home / Office)"
                value={addr.label}
                onChange={(e) => setAddr({ ...addr, label: e.target.value })}
                className="rounded-xl border border-white/80 bg-white/80 px-3.5 py-2 text-sm outline-none focus:border-brand-600 focus:bg-white"
              />
              <input
                required
                placeholder="Full name *"
                value={addr.fullName}
                onChange={(e) => setAddr({ ...addr, fullName: e.target.value })}
                className="rounded-xl border border-white/80 bg-white/80 px-3.5 py-2 text-sm outline-none focus:border-brand-600 focus:bg-white"
              />
              <input
                required
                placeholder="Phone number *"
                value={addr.phone}
                onChange={(e) => setAddr({ ...addr, phone: e.target.value })}
                className="rounded-xl border border-white/80 bg-white/80 px-3.5 py-2 text-sm outline-none focus:border-brand-600 focus:bg-white"
              />
              <input
                placeholder="District"
                value={addr.district}
                onChange={(e) => setAddr({ ...addr, district: e.target.value })}
                className="rounded-xl border border-white/80 bg-white/80 px-3.5 py-2 text-sm outline-none focus:border-brand-600 focus:bg-white"
              />
              <input
                placeholder="Area or Thana"
                value={addr.area}
                onChange={(e) => setAddr({ ...addr, area: e.target.value })}
                className="rounded-xl border border-white/80 bg-white/80 px-3.5 py-2 text-sm outline-none focus:border-brand-600 focus:bg-white"
              />
              <input
                required
                placeholder="Full street address *"
                value={addr.addressLine}
                onChange={(e) => setAddr({ ...addr, addressLine: e.target.value })}
                className="rounded-xl border border-white/80 bg-white/80 px-3.5 py-2 text-sm outline-none focus:border-brand-600 focus:bg-white"
              />
              <div className="flex items-center justify-between sm:col-span-2">
                <label className="flex items-center gap-2 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={addr.isDefault}
                    onChange={(e) => setAddr({ ...addr, isDefault: e.target.checked })}
                    className="accent-brand-700"
                  />
                  Set as default address
                </label>
                <button
                  type="submit"
                  disabled={savingAddr}
                  className="rounded-full bg-brand-700 px-6 py-2 text-xs font-semibold text-white"
                >
                  {savingAddr ? "Saving..." : "Save Address"}
                </button>
              </div>
            </form>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            {(user.addresses ?? []).map((a) => (
              <div key={a._id} className="glass-surface flex flex-col justify-between rounded-3xl p-5 text-sm">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-brand-700">{a.label || "Address"}</span>
                    {a.isDefault && (
                      <span className="rounded-full bg-gold-500 px-2.5 py-0.5 text-[10px] font-bold text-white">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="mt-2 font-medium">{a.fullName}</p>
                  <p className="text-xs text-foreground/65">{a.phone}</p>
                  <p className="mt-1 text-xs text-foreground/75">
                    {[a.addressLine, a.area, a.district].filter(Boolean).join(", ")}
                  </p>
                </div>
                <div className="mt-4 flex justify-end gap-2 border-t border-brand-100 pt-3 text-xs">
                  {!a.isDefault && (
                    <button
                      type="button"
                      onClick={() => handleDefaultAddress(a._id)}
                      className="font-semibold text-brand-700 hover:underline"
                    >
                      Make Default
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteAddress(a._id)}
                    className="font-semibold text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
            {!(user.addresses ?? []).length && !addrOpen && (
              <p className="glass-surface rounded-3xl p-8 text-center text-xs text-foreground/60 sm:col-span-2">
                No saved addresses yet.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Profile Tab */}
      {tab === "profile" && (
        <form onSubmit={handleSaveProfile} className="glass-surface max-w-lg space-y-4 rounded-3xl p-6">
          <h2 className="font-serif text-2xl font-semibold text-brand-700">Edit Profile</h2>
          <div>
            <label className="mb-1 block text-xs font-semibold text-foreground/70">Full Name</label>
            <input
              required
              value={name}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Full name"
              className="w-full rounded-xl border border-white/80 bg-white/80 px-3.5 py-2.5 text-sm outline-none focus:border-brand-600 focus:bg-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-foreground/70">Phone Number</label>
            <input
              value={phone}
              onChange={(e) => setPhoneInput(e.target.value)}
              placeholder="Phone number"
              className="w-full rounded-xl border border-white/80 bg-white/80 px-3.5 py-2.5 text-sm outline-none focus:border-brand-600 focus:bg-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-foreground/70">Email (verified)</label>
            <input
              disabled
              value={user.email}
              className="w-full rounded-xl border border-white/60 bg-white/40 px-3.5 py-2.5 text-sm text-foreground/60"
            />
          </div>
          <button
            type="submit"
            disabled={savingProfile}
            className="rounded-full bg-brand-700 px-7 py-2.5 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-50"
          >
            {savingProfile ? "Saving..." : "Save Profile"}
          </button>
        </form>
      )}
    </div>
  );
}
