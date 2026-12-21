import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/types";
import { discountPercent, formatPrice } from "@/lib/format";
import { StarIcon } from "@/components/ui/Icons";
import WishlistButton from "@/components/shared/WishlistButton";

export default function ProductCard({ product }: { product: Product }) {
  const { name, slug, price, discountPrice, images, category, ratings, stock } = product;
  const off = discountPercent(price, discountPrice);
  const image = images[0]?.url;

  return (
    <Link
      href={`/products/${slug}`}
      className="glass-card group flex flex-col rounded-2xl p-2 transition active:scale-[0.98] sm:p-2.5"
    >
      <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-brand-100/70">
        {image && (
          <Image
            src={image}
            alt={name}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        )}
        <div className="absolute left-2 top-2 flex flex-col gap-1 sm:left-2.5 sm:top-2.5">
          {off > 0 && (
            <span className="rounded-full bg-brand-700/90 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
              -{off}%
            </span>
          )}
          {stock > 0 && stock <= 5 && (
            <span className="rounded-full bg-gold-500/90 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
              Only {stock} left
            </span>
          )}
        </div>
        <WishlistButton
          productId={product._id}
          size={16}
          className="absolute right-2 top-2 h-8 w-8 sm:right-2.5 sm:top-2.5"
        />
      </div>

      <div className="mt-2.5 flex flex-1 flex-col justify-between px-1 pb-1">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-gold-600">{category?.name}</p>
          <h3 className="mt-0.5 line-clamp-1 text-xs font-semibold text-foreground group-hover:text-brand-600 sm:text-sm">
            {name}
          </h3>
        </div>

        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-1.5">
            <span className="text-sm font-bold text-brand-700 sm:text-base">{formatPrice(discountPrice ?? price)}</span>
            {off > 0 && <span className="text-[11px] text-foreground/40 line-through">{formatPrice(price)}</span>}
          </div>
          {ratings.count > 0 && (
            <div className="flex items-center gap-0.5 text-[11px] font-medium text-foreground/65">
              <StarIcon width={12} height={12} className="text-gold-500" />
              {ratings.average.toFixed(1)}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="glass-card animate-pulse rounded-2xl p-2.5">
      <div className="aspect-[3/4] rounded-xl bg-brand-100/80" />
      <div className="mt-3 h-3 w-16 rounded bg-brand-100" />
      <div className="mt-2 h-4 w-3/4 rounded bg-brand-100" />
      <div className="mt-2 h-4 w-1/3 rounded bg-brand-100" />
    </div>
  );
}
