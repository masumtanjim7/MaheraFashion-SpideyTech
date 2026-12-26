"use client";

import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { adminLoginApi } from "@/services/auth.service";
import { useAuth } from "@/store/auth";
import { ShieldIcon } from "@/components/ui/Icons";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next");
  const destination = nextParam && nextParam.startsWith("/admin") && nextParam !== "/admin/login" ? nextParam : "/admin";

  const { user, loading: authLoading, setUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authLoading && user?.role === "admin") {
      router.replace(destination);
    }
  }, [authLoading, user, router, destination]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await adminLoginApi({ email, password });
      setUser(res.data);
      router.replace(destination);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Administrator authentication failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-brand-900 via-[#4e122c] to-brand-900 px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-gold-300/25 bg-white/95 p-7 shadow-2xl backdrop-blur-xl sm:p-9">
        <div className="flex flex-col items-center text-center">
          <Image
            src="/brandlogo.jpg"
            alt="Mahera Fashion"
            width={56}
            height={56}
            className="rounded-full ring-2 ring-gold-300 shadow-md"
            priority
          />
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-brand-700">
            <ShieldIcon width={13} height={13} />
            Administrator Portal
          </span>
          <h1 className="mt-3 font-serif text-3xl font-semibold text-brand-700">Admin Sign In</h1>
          <p className="mt-1 text-xs text-foreground/65">
            Restricted to authorized Mahera Fashion administrators.
          </p>
        </div>

        {error && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-foreground/75">Admin Email</label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@maherafashion.com"
              className="w-full rounded-xl border border-brand-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-brand-700"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-foreground/75">Password</label>
            <div className="relative">
              <input
                type={showPass ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-brand-200 bg-white px-3.5 py-2.5 pr-14 text-sm outline-none focus:border-brand-700"
              />
              <button
                type="button"
                onClick={() => setShowPass((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-brand-700/70 hover:text-brand-700"
              >
                {showPass ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-brand-700 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-700/25 transition hover:bg-brand-600 active:scale-[0.98] disabled:opacity-50"
          >
            {submitting ? "Verifying..." : "Sign In to Admin Panel"}
          </button>
        </form>

        <div className="mt-6 border-t border-brand-100 pt-4 text-center text-xs text-foreground/60">
          Looking for customer login?{" "}
          <Link href="/login" className="font-semibold text-brand-700 hover:underline">
            Customer Sign In
          </Link>
        </div>
      </div>

      <Link href="/" className="mt-6 text-xs font-semibold text-gold-300/90 hover:text-white">
        ← Return to Mahera Fashion Store
      </Link>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-brand-900" />}>
      <AdminLoginForm />
    </Suspense>
  );
}
