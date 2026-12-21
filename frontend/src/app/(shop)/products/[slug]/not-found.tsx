import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
      <div className="glass-surface rounded-3xl p-8 sm:p-10">
        <p className="text-4xl">👗</p>
        <h1 className="mt-3 font-serif text-3xl font-semibold text-brand-700 sm:text-4xl">
          Product Not Found
        </h1>
        <p className="mt-2 text-sm text-foreground/70">
          Ei product-ti delete hoye geche athoba link-ti purono. Amader notun collection theke dekhe nin!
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
