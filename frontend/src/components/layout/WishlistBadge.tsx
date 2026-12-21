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
      className="relative hidden h-10 w-10 items-center justify-center rounded-full transition hover:bg-white/70 md:inline-flex"
    >
      <HeartIcon width={21} height={21} />
      {isClient && count > 0 && (
        <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}
