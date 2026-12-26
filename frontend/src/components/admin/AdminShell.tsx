"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/store/auth";
import {
  CloseIcon,
  DashboardIcon,
  GridIcon,
  HangerIcon,
  PackageIcon,
  SettingsIcon,
  StoreIcon,
  TagIcon,
  UsersIcon,
} from "@/components/ui/Icons";

const NAV_ITEMS = [
  { label: "Dashboard", shortLabel: "Home", href: "/admin", Icon: DashboardIcon },
  { label: "Orders", shortLabel: "Orders", href: "/admin/orders", Icon: PackageIcon },
  { label: "Products", shortLabel: "Products", href: "/admin/products", Icon: HangerIcon },
  { label: "Categories", shortLabel: "Categories", href: "/admin/categories", Icon: TagIcon },
  { label: "Users", shortLabel: "Users", href: "/admin/users", Icon: UsersIcon },
  { label: "Site Settings", shortLabel: "Settings", href: "/admin/settings", Icon: SettingsIcon },
];

const MOBILE_PRIMARY = NAV_ITEMS.slice(0, 4); // Home, Orders, Products, Categories

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [moreOpen, setMoreOpen] = useState(false);

  const isLoginRoute = pathname === "/admin/login";

  useEffect(() => {
    if (isLoginRoute || loading) return;
    if (!user || user.role !== "admin") {
      router.replace(`/admin/login?next=${encodeURIComponent(pathname || "/admin")}`);
    }
  }, [isLoginRoute, loading, user, router, pathname]);

  if (isLoginRoute) {
    return <>{children}</>;
  }

  if (loading || !user || user.role !== "admin") {
    return (
      <div className="grid min-h-screen place-items-center p-6">
        <div className="glass-surface rounded-3xl px-8 py-6 text-center">
          <p className="font-serif text-2xl font-semibold text-brand-700">Verifying Admin Access...</p>
          <p className="mt-1 text-xs text-foreground/60">Only authorized administrators can enter.</p>
        </div>
      </div>
    );
  }

  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
  const isMoreRoute = pathname.startsWith("/admin/users") || pathname.startsWith("/admin/settings");

  const mobileTabClass = (active: boolean) =>
    `flex flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl py-2 transition-all duration-200 ${
      active
        ? "bg-brand-700 text-white shadow-md shadow-brand-700/25"
        : "text-brand-700/80 hover:text-brand-700 active:scale-95"
    }`;

  const handleLogout = async () => {
    setMoreOpen(false);
    await logout();
    router.push("/admin/login");
  };

  return (
    <div className="flex min-h-screen">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden w-64 shrink-0 flex-col bg-brand-900 text-brand-100 lg:flex">
        <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
          <Link href="/admin" className="flex items-center gap-3">
            <Image
              src="/brandlogo.jpg"
              alt="Mahera Fashion"
              width={40}
              height={40}
              className="rounded-full ring-1 ring-gold-300"
            />
            <div>
              <p className="font-serif text-lg font-semibold leading-tight text-white">Mahera Fashion</p>
              <p className="text-[11px] uppercase tracking-widest text-gold-300">Admin Panel</p>
            </div>
          </Link>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {NAV_ITEMS.map(({ label, href, Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-brand-600 text-white shadow-sm"
                    : "text-brand-200 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon width={18} height={18} />
                {label}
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
            onClick={handleLogout}
            className="flex w-full items-center justify-center rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold text-brand-100 transition hover:bg-red-600 hover:text-white"
          >
            Sign Out ({user.name})
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Frosted App Top Header */}
        <header className="no-print glass-surface sticky top-0 z-30 flex h-14 items-center justify-between border-x-0 border-t-0 px-4 sm:h-16 sm:px-6">
          <div className="flex items-center gap-2.5">
            <Link href="/admin" className="lg:hidden">
              <Image
                src="/brandlogo.jpg"
                alt="Mahera Fashion"
                width={34}
                height={34}
                className="rounded-full ring-2 ring-white shadow-xs"
              />
            </Link>
            <div>
              <h1 className="font-serif text-xl font-semibold leading-none text-brand-700 sm:text-2xl">
                {NAV_ITEMS.find((n) => isActive(n.href))?.label ?? "Admin"}
              </h1>
              <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-widest text-gold-600 lg:hidden">
                Mahera Admin
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/admin/products"
              className="rounded-full bg-brand-700 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-600 active:scale-95"
            >
              + Product
            </Link>
            <Link
              href="/"
              target="_blank"
              aria-label="View Live Store"
              className="glass-pill hidden h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-brand-700 hover:bg-white sm:inline-flex lg:hidden"
            >
              <StoreIcon width={15} height={15} />
              Store
            </Link>
            <div className="hidden items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700 lg:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {user.name}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 pb-24 sm:p-6 lg:pb-8">{children}</main>
      </div>

      {/* Mobile "More" Lucid-Glass Bottom Sheet */}
      {moreOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden">
          <div
            onClick={() => setMoreOpen(false)}
            className="absolute inset-0 bg-brand-900/35 backdrop-blur-xs"
          />
          <div className="glass-nav absolute inset-x-3 bottom-22 rounded-3xl p-5 shadow-2xl">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-brand-700/20" />
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="font-serif text-2xl font-semibold text-brand-700">More Controls</h3>
                <p className="text-[11px] text-foreground/60">Signed in as {user.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close menu"
                className="glass-pill grid h-8 w-8 place-items-center rounded-full text-brand-700"
              >
                <CloseIcon width={15} height={15} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/admin/users"
                onClick={() => setMoreOpen(false)}
                className={`glass-card flex items-center gap-3 rounded-2xl p-3.5 text-sm font-semibold ${
                  pathname.startsWith("/admin/users") ? "bg-brand-700 text-white" : "text-brand-700"
                }`}
              >
                <UsersIcon width={18} height={18} />
                Users
              </Link>

              <Link
                href="/admin/settings"
                onClick={() => setMoreOpen(false)}
                className={`glass-card flex items-center gap-3 rounded-2xl p-3.5 text-sm font-semibold ${
                  pathname.startsWith("/admin/settings") ? "bg-brand-700 text-white" : "text-brand-700"
                }`}
              >
                <SettingsIcon width={18} height={18} />
                Site Settings
              </Link>

              <Link
                href="/"
                target="_blank"
                onClick={() => setMoreOpen(false)}
                className="glass-card flex items-center gap-3 rounded-2xl p-3.5 text-sm font-semibold text-brand-700"
              >
                <StoreIcon width={18} height={18} />
                Live Store ↗
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center justify-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-sm font-semibold text-red-700 active:scale-95"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Lucid-Glass Mobile Admin Bottom App Bar */}
      <nav
        aria-label="Admin mobile navigation"
        className="no-print fixed inset-x-0 bottom-0 z-40 px-3 pb-safe pt-2 lg:hidden"
      >
        <div className="glass-nav mx-auto flex max-w-md items-center gap-1 rounded-[1.75rem] p-1.5">
          {MOBILE_PRIMARY.map(({ shortLabel, href, Icon }) => {
            const active = isActive(href) && !moreOpen;
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMoreOpen(false)}
                className={mobileTabClass(active)}
              >
                <Icon width={20} height={20} />
                <span className="text-[10px] font-semibold">{shortLabel}</span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreOpen((o) => !o)}
            className={mobileTabClass(moreOpen || isMoreRoute)}
          >
            <GridIcon width={20} height={20} />
            <span className="text-[10px] font-semibold">More</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
