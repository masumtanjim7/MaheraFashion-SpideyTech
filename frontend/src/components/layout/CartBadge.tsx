"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { BagIcon } from "@/components/ui/Icons";
import { useCart } from "@/store/cart";

const emptySubscribe = () => () => {};

export default function CartBadge() {
  const { totalItems } = useCart();
  const isClient = useSyncExternalStore(emptySubscribe, () => true, () => false);

  return (
    <Link
      href="/cart"
      aria-label="Cart"
      className="relative inline-flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-white/70"
    >
      <BagIcon width={21} height={21} />
      {isClient && totalItems > 0 && (
        <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold-500 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white">
          {totalItems > 99 ? "99+" : totalItems}
        </span>
      )}
    </Link>
  );
}
