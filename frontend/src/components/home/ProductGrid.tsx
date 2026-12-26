import { getProducts } from "@/services/product.service";
import type { ProductQuery } from "@/types";
import ProductCard, { ProductCardSkeleton } from "@/components/shared/ProductCard";
import ErrorNotice from "@/components/shared/ErrorNotice";

export default async function ProductGrid({ query }: { query: ProductQuery }) {
  let products;
  try {
    products = (await getProducts(query)).data;
  } catch {
    return <ErrorNotice message="Unable to load products right now. Please try again shortly." />;
  }

  if (!products.length) return <ErrorNotice message="No products found." />;

  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-x-4 sm:gap-y-8 lg:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p._id} product={p} />
      ))}
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-x-4 sm:gap-y-8 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}
