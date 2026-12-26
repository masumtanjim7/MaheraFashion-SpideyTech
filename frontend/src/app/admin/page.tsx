"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { getDashboardStats } from "@/services/admin.service";
import type { DashboardStats } from "@/types";
import { formatPrice } from "@/lib/format";
import { HangerIcon, PackageIcon, SettingsIcon, TagIcon, UsersIcon } from "@/components/ui/Icons";
import SalesChart from "@/components/admin/SalesChart";

const STATUS_BADGE: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-sky-100 text-sky-800",
  processing: "bg-indigo-100 text-indigo-800",
  shipped: "bg-purple-100 text-purple-800",
  delivered: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-red-100 text-red-700",
};

export default function AdminDashboardPage() {
  const [days, setDays] = useState<7 | 30>(7);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getDashboardStats(days)
      .then((res) => {
        if (active) setStats(res.data);
      })
      .catch((e) => {
        if (active) setError(e.message || "Failed to load dashboard stats");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [days]);

  if (loading && !stats) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-white" />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-2xl bg-white" />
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

  const { counts, analytics, recentOrders, lowStockProducts, topSellingProducts } = stats;

  const cards = [
    { label: "Total Revenue", value: formatPrice(counts.totalRevenue), sub: `${counts.totalOrders} total orders`, href: "/admin/orders" },
    { label: "Products", value: String(counts.totalProducts), sub: `${counts.activeProducts} active · ${counts.lowStockCount} low stock`, href: "/admin/products" },
    { label: "Categories", value: String(counts.totalCategories), sub: "Manage images & catalog", href: "/admin/categories" },
    { label: "Customers & Users", value: String(counts.totalUsers), sub: `${counts.pendingOrders} pending orders`, href: "/admin/users" },
  ];

  return (
    <div className="space-y-6">
      {/* KPI cards (2-column compact mobile app grid, 4-column desktop) */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {cards.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className="glass-card min-w-0 rounded-2xl p-3.5 sm:p-5 active:scale-[0.98]"
          >
            <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-foreground/55 sm:text-[11px]">{c.label}</p>
            <p className="mt-1 truncate font-serif text-xl font-semibold text-brand-700 sm:mt-1.5 sm:text-3xl">{c.value}</p>
            <p className="mt-1 line-clamp-1 text-[11px] text-foreground/60 sm:text-xs">{c.sub}</p>
          </Link>
        ))}
      </div>

      {/* Quick Sections */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {[
          { label: "Add / Edit Products", href: "/admin/products", Icon: HangerIcon },
          { label: "Category Images", href: "/admin/categories", Icon: TagIcon },
          { label: "Manage Orders", href: "/admin/orders", Icon: PackageIcon },
          { label: "Manage Users", href: "/admin/users", Icon: UsersIcon },
          { label: "Homepage & Settings", href: "/admin/settings", Icon: SettingsIcon },
        ].map(({ label, href, Icon }) => (
          <Link
            key={href}
            href={href}
            className="flex items-center gap-2.5 rounded-xl border border-brand-100 bg-white px-4 py-3 text-xs font-semibold text-brand-700 transition hover:bg-brand-50"
          >
            <Icon width={16} height={16} />
            <span>{label}</span>
          </Link>
        ))}
      </div>

      {/* Sales Analytics Chart */}
      {analytics && (
        <SalesChart
          days={days}
          onDaysChange={setDays}
          periodRevenue={analytics.periodRevenue}
          periodOrders={analytics.periodOrders}
          avgOrderValue={analytics.avgOrderValue}
          data={analytics.salesChart}
        />
      )}

      {/* Top Selling + Recent Orders + Low Stock */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Top Selling Products */}
        <section className="rounded-2xl border border-brand-100 bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-xl font-semibold text-brand-700">Top Selling</h2>
            <Link href="/admin/products" className="text-xs font-semibold text-brand-600 hover:underline">
              All →
            </Link>
          </div>
          <div className="divide-y divide-brand-50">
            {(topSellingProducts || []).map((p, idx) => (
              <div key={p._id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="w-4 text-xs font-bold text-gold-600">#{idx + 1}</span>
                  <div className="relative h-10 w-9 shrink-0 overflow-hidden rounded-lg bg-brand-100">
                    {p.images[0]?.url && <Image src={p.images[0].url} alt={p.name} fill sizes="36px" className="object-cover" />}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">{p.name}</p>
                    <p className="text-xs text-foreground/55">{formatPrice(p.discountPrice ?? p.price)}</p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
                  {p.sold} sold
                </span>
              </div>
            ))}
          </div>
        </section>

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
                  <p className="font-mono text-xs font-bold text-brand-700">{o.orderNumber}</p>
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
                <div className="flex min-w-0 items-center gap-3">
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
            {!lowStockProducts.length && <p className="py-6 text-center text-xs text-foreground/50">All products well stocked.</p>}
          </div>
        </section>
      </div>
    </div>
  );
}
