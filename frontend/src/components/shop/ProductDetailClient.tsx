"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Product } from "@/types";
import { discountPercent, formatPrice } from "@/lib/format";
import { trackAddToCart, trackViewContent } from "@/lib/metaPixel";
import { useCart } from "@/store/cart";
import { CheckIcon, CloseIcon, ReturnIcon, RulerIcon, ShieldIcon, StarIcon, TruckIcon } from "@/components/ui/Icons";
import WishlistButton from "@/components/shared/WishlistButton";
import ProductGallery from "./ProductGallery";

export default function ProductDetailClient({ product }: { product: Product }) {
  const router = useRouter();
  const { addItem } = useCart();

  const [selectedSize, setSelectedSize] = useState(product.sizes?.[0] ?? "");
  const [selectedColor, setSelectedColor] = useState(product.colors?.[0] ?? "");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [sizeChartOpen, setSizeChartOpen] = useState(false);

  const unitPrice = product.discountPrice ?? product.price;
  const off = discountPercent(product.price, product.discountPrice);
  const outOfStock = product.stock <= 0;
  const hasSizeChart = Boolean(product.sizeChart?.enabled && product.sizeChart.rows?.length);
  const showLengthCol = Boolean(product.sizeChart?.rows?.some((r) => r.length));
  const showWeightCol = Boolean(product.sizeChart?.rows?.some((r) => r.weight));
  const showChestCol = Boolean(product.sizeChart?.rows?.some((r) => r.chest));

  const viewedProductRef = useRef<string | null>(null);
  useEffect(() => {
    if (viewedProductRef.current === product._id) return;
    viewedProductRef.current = product._id;
    trackViewContent({
      id: product._id,
      name: product.name,
      category: product.category?.name,
      value: unitPrice,
    });
  }, [product._id, product.name, product.category?.name, unitPrice]);

  const pushToCart = (openDrawer = true) => {
    if (outOfStock) return false;
    addItem(
      {
        productId: product._id,
        slug: product.slug,
        name: product.name,
        image: product.images[0]?.url || "",
        price: unitPrice,
        regularPrice: product.price,
        stock: product.stock,
        quantity: qty,
        size: selectedSize || undefined,
        color: selectedColor || undefined,
      },
      { openDrawer }
    );
    trackAddToCart({
      id: product._id,
      name: product.name,
      value: unitPrice * qty,
      quantity: qty,
    });
    return true;
  };

  const handleAddToCart = () => {
    if (!pushToCart(true)) return;
    setAdded(true);
    setTimeout(() => setAdded(false), 2200);
  };

  const handleBuyNow = () => {
    if (!pushToCart(false)) return;
    router.push("/checkout");
  };

  return (
    <>
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-10">
        {/* Multi-Image Gallery with Hover Zoom & Fullscreen Lightbox */}
        <ProductGallery images={product.images} name={product.name} discountPercent={off} />

        {/* Info */}
        <div className="glass-surface space-y-6 rounded-3xl p-5 sm:p-8">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-gold-600">
            {product.category && (
              <Link href={`/products?category=${product.category.slug}`} className="hover:underline">
                {product.category.name}
              </Link>
            )}
            <span>·</span>
            <span>{product.brand || "Mahera Fashion"}</span>
          </div>

          <div className="flex items-start justify-between gap-3">
            <h1 className="mt-2 font-serif text-3xl font-semibold text-brand-700 sm:text-4xl">{product.name}</h1>
            <WishlistButton productId={product._id} size={20} className="mt-2 h-11 w-11 shrink-0" />
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-foreground/60">
            {product.ratings.count > 0 && (
              <span className="flex items-center gap-1 font-medium text-foreground">
                <StarIcon width={14} height={14} className="text-gold-500" />
                {product.ratings.average.toFixed(1)} ({product.ratings.count} reviews)
              </span>
            )}
            <span>{product.sold} sold</span>
            {product.sku && <span>SKU: {product.sku}</span>}
          </div>
        </div>

        {/* Price */}
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1.5 border-y border-brand-100 py-4">
          <span className="font-serif text-3xl font-semibold text-brand-700 sm:text-4xl">{formatPrice(unitPrice)}</span>
          {off > 0 && (
            <>
              <span className="text-base text-foreground/40 line-through sm:text-lg">{formatPrice(product.price)}</span>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                Save {formatPrice(product.price - unitPrice)}
              </span>
            </>
          )}
        </div>

        {/* Stock */}
        <p className="text-sm">
          Availability:{" "}
          {outOfStock ? (
            <span className="font-semibold text-red-600">Out of Stock</span>
          ) : product.stock <= 5 ? (
            <span className="font-semibold text-amber-700">Only {product.stock} left in stock!</span>
          ) : (
            <span className="font-semibold text-emerald-700">In Stock ({product.stock} available)</span>
          )}
        </p>

        {/* Sizes */}
        {product.sizes?.length > 0 ? (
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-foreground/70">
                Size: <span className="text-brand-700">{selectedSize}</span>
              </p>
              {hasSizeChart && (
                <button
                  type="button"
                  onClick={() => setSizeChartOpen(true)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 underline decoration-gold-500 underline-offset-4 hover:text-brand-600"
                >
                  <RulerIcon width={14} height={14} />
                  Size Chart
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSelectedSize(s)}
                  className={`min-w-[44px] rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                    selectedSize === s
                      ? "border-brand-700 bg-brand-700 text-white"
                      : "border-brand-200 bg-white text-foreground hover:border-brand-500"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          hasSizeChart && (
            <div>
              <button
                type="button"
                onClick={() => setSizeChartOpen(true)}
                className="glass-pill inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold text-brand-700 hover:bg-white"
              >
                <RulerIcon width={14} height={14} />
                View Size Chart
              </button>
            </div>
          )
        )}

        {/* Colors */}
        {product.colors?.length > 0 && (
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-foreground/70">
              Color: <span className="text-brand-700">{selectedColor}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {product.colors.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSelectedColor(c)}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                    selectedColor === c
                      ? "border-brand-700 bg-brand-50 text-brand-700 ring-1 ring-brand-700"
                      : "border-brand-200 bg-white text-foreground hover:border-brand-500"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Quantity + Buttons */}
        <div className="space-y-3 pt-2">
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <div className="flex shrink-0 items-center rounded-full border border-brand-200 bg-white">
              <button
                type="button"
                disabled={qty <= 1}
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="px-3.5 py-2.5 text-sm font-bold text-brand-700 disabled:opacity-40 sm:px-4"
              >
                −
              </button>
              <span className="w-7 text-center text-sm font-semibold sm:w-8">{qty}</span>
              <button
                type="button"
                disabled={outOfStock || qty >= product.stock}
                onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                className="px-3.5 py-2.5 text-sm font-bold text-brand-700 disabled:opacity-40 sm:px-4"
              >
                +
              </button>
            </div>

            <button
              type="button"
              disabled={outOfStock}
              onClick={handleAddToCart}
              className="flex min-w-[140px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-brand-700 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-700/20 transition hover:bg-brand-600 active:scale-[0.98] disabled:opacity-40 sm:px-6"
            >
              {added ? (
                <>
                  <CheckIcon width={16} height={16} />
                  Added to Cart
                </>
              ) : outOfStock ? (
                "Out of Stock"
              ) : (
                "Add to Cart"
              )}
            </button>

            <button
              type="button"
              disabled={outOfStock}
              onClick={handleBuyNow}
              className="w-full rounded-full border border-gold-500 bg-gold-500 px-7 py-3 text-sm font-semibold text-white transition hover:bg-gold-600 active:scale-[0.98] disabled:opacity-40 sm:w-auto"
            >
              Buy Now · {formatPrice(unitPrice * qty)}
            </button>
          </div>

          {added && (
            <p className="text-xs font-medium text-emerald-700">
              Item added to your cart.{" "}
              <Link href="/cart" className="font-semibold underline">
                View Cart →
              </Link>
            </p>
          )}
        </div>

        {/* Description & Meta */}
        <div className="space-y-3 border-t border-brand-100 pt-5 text-sm leading-relaxed text-foreground/80">
          <h2 className="font-serif text-xl font-semibold text-brand-700">Product Details</h2>
          <p className="whitespace-pre-line">{product.description}</p>
          {product.fabric && (
            <p>
              <span className="font-semibold text-foreground">Fabric:</span> {product.fabric}
            </p>
          )}
        </div>

        {/* Service highlights */}
        <div className="grid grid-cols-3 gap-2.5 rounded-2xl bg-white/55 p-3.5 text-center text-xs ring-1 ring-white/80">
          <div className="flex flex-col items-center gap-1.5 text-brand-700">
            <TruckIcon width={20} height={20} />
            <span>Fast Delivery</span>
          </div>
          <div className="flex flex-col items-center gap-1.5 text-brand-700">
            <ShieldIcon width={20} height={20} />
            <span>Cash on Delivery</span>
          </div>
          <div className="flex flex-col items-center gap-1.5 text-brand-700">
            <ReturnIcon width={20} height={20} />
            <span>7-Day Exchange</span>
          </div>
        </div>
      </div>
    </div>

    {/* Lucid Glass Size Chart Modal */}
    {sizeChartOpen && hasSizeChart && product.sizeChart && (
      <div
        onClick={() => setSizeChartOpen(false)}
        className="fixed inset-0 z-50 flex items-center justify-center bg-brand-900/45 p-4 backdrop-blur-sm"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="glass-nav max-h-[85dvh] w-full max-w-lg overflow-y-auto rounded-3xl p-5 shadow-2xl sm:p-6"
        >
          <div className="flex items-start justify-between gap-3 border-b border-brand-100 pb-3">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-gold-600">
                <RulerIcon width={13} height={13} />
                Size Guide ({product.sizeChart.unit || "inches"})
              </p>
              <h3 className="mt-0.5 font-serif text-2xl font-semibold text-brand-700">{product.name}</h3>
            </div>
            <button
              type="button"
              onClick={() => setSizeChartOpen(false)}
              aria-label="Close size chart"
              className="glass-pill grid h-8 w-8 place-items-center rounded-full text-brand-700 hover:bg-white"
            >
              <CloseIcon width={15} height={15} />
            </button>
          </div>

          <div className="mt-4 overflow-x-auto rounded-2xl border border-white/80 bg-white/75">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-brand-100 bg-brand-50/80 text-[11px] uppercase tracking-wider text-brand-700">
                <tr>
                  <th className="px-4 py-2.5">Size</th>
                  {showChestCol && <th className="px-4 py-2.5">Chest</th>}
                  {showLengthCol && <th className="px-4 py-2.5">Length</th>}
                  {showWeightCol && <th className="px-4 py-2.5">Weight</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-50">
                {product.sizeChart.rows.map((row, idx) => {
                  const isCurrent = selectedSize && row.size.toLowerCase() === selectedSize.toLowerCase();
                  return (
                    <tr
                      key={idx}
                      onClick={() => {
                        if (product.sizes.includes(row.size)) setSelectedSize(row.size);
                      }}
                      className={isCurrent ? "bg-brand-100/70 font-semibold text-brand-700" : "hover:bg-brand-50/40"}
                    >
                      <td className="px-4 py-2.5 font-semibold text-brand-700">{row.size}</td>
                      {showChestCol && <td className="px-4 py-2.5">{row.chest || "—"}</td>}
                      {showLengthCol && <td className="px-4 py-2.5">{row.length || "—"}</td>}
                      {showWeightCol && <td className="px-4 py-2.5">{row.weight || "—"}</td>}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {product.sizeChart.note && (
            <p className="mt-3 text-xs text-foreground/65">{product.sizeChart.note}</p>
          )}
        </div>
      </div>
    )}
    </>
  );
}
