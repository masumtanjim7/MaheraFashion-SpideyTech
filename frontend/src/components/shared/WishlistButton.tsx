"use client";

import { useSyncExternalStore } from "react";
import { useWishlist } from "@/store/wishlist";

const emptySubscribe = () => () => {};

interface Props {
  productId: string;
  className?: string;
  size?: number;
}

export default function WishlistButton({ productId, className = "", size = 18 }: Props) {
  const { isWishlisted, toggle } = useWishlist();
  const isClient = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const active = isClient && isWishlisted(productId);

  return (
    <button
      type="button"
      aria-label={active ? "Remove from wishlist" : "Add to wishlist"}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(productId);
      }}
      className={`glass-pill grid place-items-center rounded-full transition active:scale-90 ${
        active ? "text-rose-600 bg-white/95" : "text-brand-700/80 hover:bg-white hover:text-rose-600"
      } ${className}`}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill={active ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M19.5 12.6 12 20l-7.5-7.4A5 5 0 1 1 12 6a5 5 0 1 1 7.5 6.6Z" />
      </svg>
    </button>
  );
}
