"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { resendOtpApi, verifyOtpApi } from "@/services/auth.service";
import { useAuth } from "@/store/auth";

function VerifyOtpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const { setUser } = useAuth();

  const [otp, setOtp] = useState("");
  const [devOtp, setDevOtp] = useState(() =>
    typeof window !== "undefined" ? sessionStorage.getItem("mahera_dev_otp") || "" : ""
  );
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await verifyOtpApi({ email, otp: otp.trim() });
      sessionStorage.removeItem("mahera_dev_otp");
      setUser(res.data);
      router.push("/account");
    } catch (err) {
      setError(err instanceof Error ? err.message : "OTP verification failed");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email || cooldown > 0) return;
    setError("");
    setInfo("");
    setResending(true);
    try {
      const res = await resendOtpApi({ email, purpose: "verify" });
      if (res.data?.devOtp) {
        setDevOtp(res.data.devOtp);
        sessionStorage.setItem("mahera_dev_otp", res.data.devOtp);
      }
      setInfo("A new 6-digit OTP has been sent to your email.");
      setCooldown(30);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not resend OTP");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="mb-3 flex items-center justify-center gap-2 text-[11px] font-semibold">
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-700">1. Details</span>
          <span className="text-brand-300">→</span>
          <span className="rounded-full bg-brand-700 px-3 py-1 text-white">2. Email OTP</span>
        </div>
        <h1 className="font-serif text-3xl font-semibold text-brand-700">Verify Your Email</h1>
        <p className="mt-1 text-xs text-foreground/65">
          Enter the 6-digit code sent to <b className="text-brand-700">{email || "your email"}</b>
        </p>
      </div>

      {devOtp && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-center text-xs text-amber-900">
          Development OTP: <b className="font-mono text-sm tracking-widest">{devOtp}</b>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
          {error}
        </div>
      )}
      {info && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
          {info}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          inputMode="numeric"
          maxLength={6}
          required
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
          placeholder="6-digit OTP"
          className="w-full rounded-2xl border border-white/80 bg-white/85 py-3.5 pl-[0.35em] text-center font-mono text-xl font-bold tracking-[0.35em] text-brand-700 outline-none focus:border-brand-600 focus:bg-white sm:pl-[0.5em] sm:text-2xl sm:tracking-[0.5em]"
        />

        <button
          type="submit"
          disabled={loading || otp.length < 6}
          className="w-full rounded-full bg-brand-700 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-700/25 transition hover:bg-brand-600 disabled:opacity-50"
        >
          {loading ? "Verifying..." : "Verify & Continue"}
        </button>
      </form>

      <div className="text-center text-xs text-foreground/70">
        Didn&apos;t receive the code?{" "}
        <button
          type="button"
          onClick={handleResend}
          disabled={resending || cooldown > 0}
          className="font-semibold text-brand-700 hover:underline disabled:opacity-50"
        >
          {cooldown > 0 ? `Resend in ${cooldown}s` : resending ? "Sending..." : "Resend OTP"}
        </button>
      </div>
    </div>
  );
}

export default function VerifyOtpPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-white/50" />}>
      <VerifyOtpForm />
    </Suspense>
  );
}
