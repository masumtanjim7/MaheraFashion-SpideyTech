import { getProducts } from "@/services/product.service";
import type { ProductQuery } from "@/types";
import ProductCard, { ProductCardSkeleton } from "@/components/shared/ProductCard";
import ErrorNotice from "@/components/shared/ErrorNotice";

export default async function ProductGrid({ query }: { query: ProductQuery }) {
  let products;
  try {
    products = (await getProducts(query)).data;
  } catch {
    return <ErrorNotice message="Products load kora jacche na. Backend server cholche kina check koro." />;
  }

  if (!products.length) return <ErrorNotice message="Kono product pawa jay nai." />;

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p._id} product={p} />
      ))}
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}
