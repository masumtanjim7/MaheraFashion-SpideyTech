"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/store/auth";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/admin", icon: "📊" },
  { label: "Products", href: "/admin/products", icon: "👗" },
  { label: "Categories", href: "/admin/categories", icon: "🏷️" },
  { label: "Orders", href: "/admin/orders", icon: "📦" },
  { label: "Users", href: "/admin/users", icon: "👥" },
  { label: "Site Settings", href: "/admin/settings", icon: "⚙️" },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(pathname || "/admin")}`);
    } else if (user.role !== "admin") {
      router.replace("/account");
    }
  }, [loading, user, router, pathname]);

  if (loading || !user || user.role !== "admin") {
    return (
      <div className="grid min-h-screen place-items-center bg-[#f8f4f2] p-6">
        <div className="glass-surface rounded-3xl px-8 py-6 text-center">
          <p className="font-serif text-2xl font-semibold text-brand-700">Verifying Admin Access...</p>
          <p className="mt-1 text-xs text-foreground/60">Only authorized administrators can enter.</p>
        </div>
      </div>
    );
  }

  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  return (
    <div className="flex min-h-screen bg-[#f8f4f2]">
      {/* Mobile backdrop */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-brand-900 text-brand-100 transition-transform lg:static lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <Link href="/admin" className="flex items-center gap-3">
            <Image src="/brandlogo.jpg" alt="Mahera Fashion" width={40} height={40} className="rounded-full ring-1 ring-gold-300" />
            <div>
              <p className="font-serif text-lg font-semibold leading-tight text-white">Mahera Fashion</p>
              <p className="text-[11px] uppercase tracking-widest text-gold-300">Admin Panel</p>
            </div>
          </Link>
          <button
            onClick={() => setOpen(false)}
            className="rounded-lg p-1 text-brand-200 hover:bg-white/10 lg:hidden"
            aria-label="Close sidebar"
          >
            ✕
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-brand-600 text-white shadow-sm"
                    : "text-brand-200 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="text-base">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-white/10 p-4">
          <Link
            href="/"
            target="_blank"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-gold-300/40 bg-white/5 px-3 py-2 text-xs font-semibold text-gold-300 transition hover:bg-gold-500 hover:text-white"
          >
            View Live Store ↗
          </Link>
          <button
            type="button"
            onClick={async () => {
              await logout();
              router.push("/login");
            }}
            className="flex w-full items-center justify-center rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold text-brand-100 transition hover:bg-red-600 hover:text-white"
          >
            Sign Out ({user.name})
          </button>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-brand-100 bg-white/90 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setOpen(true)}
              className="rounded-lg border border-brand-200 px-2.5 py-1.5 text-sm text-brand-700 lg:hidden"
              aria-label="Open menu"
            >
              ☰
            </button>
            <h1 className="font-serif text-xl font-semibold text-brand-700">
              {NAV_ITEMS.find((n) => isActive(n.href))?.label ?? "Admin"}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/admin/products"
              className="hidden rounded-full bg-brand-700 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-600 sm:inline-block"
            >
              + Add Product
            </Link>
            <div className="flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Admin
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
