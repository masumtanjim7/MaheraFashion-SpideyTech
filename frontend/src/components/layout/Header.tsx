import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { NAV_LINKS } from "@/constants";
import AnnouncementBar from "./AnnouncementBar";
import CartBadge from "./CartBadge";
import WishlistBadge from "./WishlistBadge";
import AccountLink from "./AccountLink";
import SearchTrigger from "@/components/shop/SearchOverlay";

export default function Header() {
  return (
    <header className="sticky top-0 z-40">
      <Suspense fallback={<div className="h-7 bg-brand-700" />}>
        <AnnouncementBar />
      </Suspense>

      <div className="glass-surface border-x-0 border-t-0">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3 sm:h-16 sm:gap-3 sm:px-6">
          {/* Logo */}
          <Link href="/" className="flex min-w-0 items-center gap-2 shrink-0 sm:gap-2.5">
            <Image
              src="/brandlogo.jpg"
              alt="Mahera Fashion"
              width={40}
              height={40}
              className="h-8 w-8 rounded-full ring-2 ring-white/80 shadow-sm sm:h-10 sm:w-10"
              priority
            />
            <span className="whitespace-nowrap font-serif text-lg font-semibold leading-none text-brand-700 sm:text-2xl">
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

          {/* Right actions */}
          <div className="flex items-center gap-1.5 text-brand-700">
            <SearchTrigger />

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
