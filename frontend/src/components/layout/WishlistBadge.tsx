"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { HeartIcon } from "@/components/ui/Icons";
import { useWishlist } from "@/store/wishlist";

const emptySubscribe = () => () => {};

export default function WishlistBadge() {
  const { count } = useWishlist();
  const isClient = useSyncExternalStore(emptySubscribe, () => true, () => false);

  return (
    <Link
      href="/wishlist"
      aria-label="Wishlist"
      className="relative inline-flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-white/70 active:scale-95 md:h-10 md:w-10"
    >
      <HeartIcon width={20} height={20} />
      {isClient && count > 0 && (
        <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white md:right-1 md:top-1">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}
