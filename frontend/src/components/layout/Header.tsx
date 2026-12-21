import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { NAV_LINKS } from "@/constants";
import { SearchIcon } from "@/components/ui/Icons";
import AnnouncementBar from "./AnnouncementBar";
import CartBadge from "./CartBadge";
import WishlistBadge from "./WishlistBadge";
import AccountLink from "./AccountLink";

export default function Header() {
  return (
    <header className="sticky top-0 z-40">
      <Suspense fallback={<div className="h-7 bg-brand-700" />}>
        <AnnouncementBar />
      </Suspense>

      <div className="glass-surface border-x-0 border-t-0">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:h-16 sm:px-6">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <Image
              src="/brandlogo.jpg"
              alt="Mahera Fashion"
              width={40}
              height={40}
              className="h-9 w-9 rounded-full ring-2 ring-white/80 shadow-sm sm:h-10 sm:w-10"
              priority
            />
            <span className="font-serif text-xl font-semibold leading-none text-brand-700 sm:text-2xl">
              Mahera <span className="text-gold-500">Fashion</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 rounded-full bg-white/45 p-1 text-sm font-medium text-foreground/80 ring-1 ring-white/70 md:flex">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="rounded-full px-4 py-1.5 transition hover:bg-white/80 hover:text-brand-700"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          {/* Right actions (mobile compact app search + cart; desktop full icons) */}
          <div className="flex items-center gap-1 text-brand-700">
            <Link
              href="/products"
              aria-label="Search"
              className="glass-pill flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-brand-700/80 transition hover:bg-white md:p-2"
            >
              <SearchIcon width={18} height={18} />
              <span className="md:hidden">Search</span>
            </Link>

            <WishlistBadge />
            <AccountLink />

            <div className="hidden md:block">
              <CartBadge />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
