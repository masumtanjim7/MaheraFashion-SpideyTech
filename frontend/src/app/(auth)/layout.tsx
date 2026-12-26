import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <Link href="/" className="mb-6 flex items-center gap-3">
        <Image
          src="/brandlogo.jpg"
          alt="Mahera Fashion"
          width={48}
          height={48}
          className="rounded-full ring-2 ring-white shadow-md"
          priority
        />
        <span className="font-serif text-3xl font-semibold text-brand-700">
          Mahera <span className="text-gold-500">Fashion</span>
        </span>
      </Link>

      <div className="glass-surface w-full max-w-md rounded-3xl p-6 sm:p-8">{children}</div>

      <Link href="/" className="mt-6 text-xs font-semibold text-brand-700/75 hover:text-brand-700">
        ← Back to Store
      </Link>
    </div>
  );
}
