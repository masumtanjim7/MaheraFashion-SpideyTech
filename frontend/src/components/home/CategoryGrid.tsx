import Image from "next/image";
import Link from "next/link";
import { getCategories } from "@/services/category.service";
import ErrorNotice from "@/components/shared/ErrorNotice";

export default async function CategoryGrid() {
  let categories;
  try {
    categories = (await getCategories()).data;
  } catch {
    return <ErrorNotice message="Categories load kora jacche na. Backend server cholche kina check koro." />;
  }

  return (
    <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 no-scrollbar md:mx-0 md:grid md:grid-cols-4 md:gap-4 md:overflow-visible md:px-0 lg:grid-cols-7">
      {categories.map((c) => (
        <Link
          key={c._id}
          href={`/products?category=${c.slug}`}
          className="glass-card group flex w-[92px] shrink-0 snap-start flex-col items-center rounded-2xl p-2.5 text-center active:scale-95 md:w-auto md:p-3"
        >
          <div className="relative aspect-square w-full overflow-hidden rounded-full ring-2 ring-white/90 shadow-sm transition group-hover:ring-gold-500">
            {c.image?.url && (
              <Image
                src={c.image.url}
                alt={c.name}
                fill
                sizes="(min-width: 1024px) 14vw, 90px"
                className="object-cover transition duration-500 group-hover:scale-110"
              />
            )}
          </div>
          <p className="mt-2.5 line-clamp-1 text-xs font-semibold text-brand-700 sm:text-sm">{c.name}</p>
        </Link>
      ))}
    </div>
  );
}

export function CategoryGridSkeleton() {
  return (
    <div className="flex gap-3 overflow-hidden md:grid md:grid-cols-4 lg:grid-cols-7">
      {Array.from({ length: 7 }).map((_, i) => (
        <div key={i} className="glass-card w-[92px] shrink-0 animate-pulse rounded-2xl p-2.5 md:w-auto">
          <div className="aspect-square rounded-full bg-brand-100" />
          <div className="mx-auto mt-2.5 h-3 w-14 rounded bg-brand-100" />
        </div>
      ))}
    </div>
  );
}
