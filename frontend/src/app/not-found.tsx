import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-16 text-center">
      <div className="glass-surface w-full max-w-md rounded-3xl p-8 sm:p-10">
        <p className="font-serif text-6xl font-semibold text-gold-500">404</p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-brand-700">Page Not Found</h1>
        <p className="mt-2 text-sm text-foreground/65">
          The page you are looking for does not exist or may have been moved.
        </p>
        <Link
          href="/"
          className="mt-7 inline-block rounded-full bg-brand-700 px-7 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-brand-600"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
