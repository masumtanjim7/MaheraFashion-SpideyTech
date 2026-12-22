import Link from "next/link";
import { HangerIcon } from "@/components/ui/Icons";

export default function ProductNotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
      <div className="glass-surface rounded-3xl p-8 sm:p-10">
        <div className="glass-pill mx-auto grid h-14 w-14 place-items-center rounded-2xl text-brand-600">
          <HangerIcon width={26} height={26} />
        </div>
        <h1 className="mt-4 font-serif text-3xl font-semibold text-brand-700 sm:text-4xl">
          Product Not Found
        </h1>
        <p className="mt-2 text-sm text-foreground/70">
          This product may have been removed or the link is outdated. Explore our latest collection instead.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/products"
            className="rounded-full bg-brand-700 px-7 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-brand-600"
          >
            Browse All Products
          </Link>
          <Link
            href="/"
            className="glass-pill rounded-full px-7 py-2.5 text-sm font-semibold text-brand-700 hover:bg-white"
          >
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}
