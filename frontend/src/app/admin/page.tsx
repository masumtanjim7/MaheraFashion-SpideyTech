"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { getDashboardStats } from "@/services/admin.service";
import type { DashboardStats } from "@/types";
import { formatPrice } from "@/lib/format";

const STATUS_BADGE: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-sky-100 text-sky-800",
  processing: "bg-indigo-100 text-indigo-800",
  shipped: "bg-purple-100 text-purple-800",
  delivered: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-red-100 text-red-700",
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getDashboardStats()
      .then((res) => setStats(res.data))
      .catch((e) => setError(e.message || "Failed to load dashboard stats"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl bg-white" />
        ))}
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        {error || "Could not load dashboard."}
      </div>
    );
  }

  const { counts, recentOrders, lowStockProducts } = stats;

  const cards = [
    { label: "Total Revenue", value: formatPrice(counts.totalRevenue), sub: `${counts.totalOrders} orders`, href: "/admin/orders" },
    { label: "Products", value: String(counts.totalProducts), sub: `${counts.activeProducts} active · ${counts.lowStockCount} low stock`, href: "/admin/products" },
    { label: "Categories", value: String(counts.totalCategories), sub: "Manage images & order", href: "/admin/categories" },
    { label: "Customers & Users", value: String(counts.totalUsers), sub: `${counts.pendingOrders} pending orders`, href: "/admin/users" },
  ];

  return (
    <div className="space-y-6">
      {/* KPI cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className="rounded-2xl border border-brand-100 bg-white p-5 transition hover:border-brand-300 hover:shadow-sm"
          >
            <p className="text-xs font-medium uppercase tracking-wider text-foreground/50">{c.label}</p>
            <p className="mt-2 font-serif text-3xl font-semibold text-brand-700">{c.value}</p>
            <p className="mt-1 text-xs text-foreground/60">{c.sub}</p>
          </Link>
        ))}
      </div>

      {/* Quick Sections */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {[
          { label: "Add / Edit Products", href: "/admin/products", icon: "👗" },
          { label: "Category Images", href: "/admin/categories", icon: "🏷️" },
          { label: "Manage Orders", href: "/admin/orders", icon: "📦" },
          { label: "Manage Users", href: "/admin/users", icon: "👥" },
          { label: "Homepage & Settings", href: "/admin/settings", icon: "⚙️" },
        ].map((q) => (
          <Link
            key={q.href}
            href={q.href}
            className="flex items-center gap-2.5 rounded-xl border border-brand-100 bg-white px-4 py-3 text-xs font-semibold text-brand-700 transition hover:bg-brand-50"
          >
            <span>{q.icon}</span>
            <span>{q.label}</span>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Orders */}
        <section className="rounded-2xl border border-brand-100 bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-xl font-semibold text-brand-700">Recent Orders</h2>
            <Link href="/admin/orders" className="text-xs font-semibold text-brand-600 hover:underline">
              View all →
            </Link>
          </div>
          <div className="divide-y divide-brand-50">
            {recentOrders.map((o) => (
              <div key={o._id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-medium text-foreground">{o.orderNumber}</p>
                  <p className="text-xs text-foreground/60">{o.shippingAddress.fullName} · {o.items.length} item(s)</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-brand-700">{formatPrice(o.total)}</p>
                  <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${STATUS_BADGE[o.orderStatus] ?? "bg-gray-100"}`}>
                    {o.orderStatus}
                  </span>
                </div>
              </div>
            ))}
            {!recentOrders.length && <p className="py-6 text-center text-xs text-foreground/50">No orders yet.</p>}
          </div>
        </section>

        {/* Low Stock Products */}
        <section className="rounded-2xl border border-brand-100 bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-xl font-semibold text-brand-700">Low Stock Alert</h2>
            <Link href="/admin/products" className="text-xs font-semibold text-brand-600 hover:underline">
              Manage →
            </Link>
          </div>
          <div className="divide-y divide-brand-50">
            {lowStockProducts.map((p) => (
              <div key={p._id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-brand-100">
                    {p.images[0]?.url && <Image src={p.images[0].url} alt={p.name} fill sizes="40px" className="object-cover" />}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">{p.name}</p>
                    <p className="text-xs text-foreground/60">{p.category?.name}</p>
                  </div>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${p.stock <= 5 ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-800"}`}>
                  {p.stock} left
                </span>
              </div>
            ))}
            {!lowStockProducts.length && <p className="py-6 text-center text-xs text-foreground/50">All products well stocked!</p>}
          </div>
        </section>
      </div>
    </div>
  );
}
