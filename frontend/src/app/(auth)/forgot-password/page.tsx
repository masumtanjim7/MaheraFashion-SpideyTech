"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { forgotPasswordApi, resetPasswordApi } from "@/services/auth.service";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [devOtp, setDevOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const sendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await forgotPasswordApi(email);
      if (res.data?.devOtp) setDevOtp(res.data.devOtp);
      setStep(2);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send reset OTP");
    } finally {
      setLoading(false);
    }
  };

  const resetPass = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await resetPasswordApi({ email, otp: otp.trim(), newPassword });
      setSuccess("Password reset successful! Redirecting to login...");
      setTimeout(() => router.push("/login"), 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Reset failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="mb-3 flex items-center justify-center gap-2 text-[11px] font-semibold">
          <span className={`rounded-full px-3 py-1 ${step === 1 ? "bg-brand-700 text-white" : "bg-emerald-100 text-emerald-700"}`}>
            1. Email
          </span>
          <span className="text-brand-300">→</span>
          <span className={`rounded-full px-3 py-1 ${step === 2 ? "bg-brand-700 text-white" : "bg-brand-100 text-brand-700/60"}`}>
            2. OTP &amp; New Password
          </span>
        </div>
        <h1 className="font-serif text-3xl font-semibold text-brand-700">Reset Password</h1>
        <p className="mt-1 text-xs text-foreground/65">
          {step === 1
            ? "Enter your account email to receive a 6-digit reset OTP"
            : `Enter the OTP sent to ${email} and set your new password`}
        </p>
      </div>

      {devOtp && step === 2 && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-center text-xs text-amber-900">
          Dev Reset OTP: <b className="font-mono text-sm tracking-widest">{devOtp}</b>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
          {success}
        </div>
      )}

      {step === 1 ? (
        <form onSubmit={sendOtp} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-foreground/75">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="w-full rounded-xl border border-white/80 bg-white/80 px-3.5 py-2.5 text-sm outline-none focus:border-brand-600 focus:bg-white"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-brand-700 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-700/25 hover:bg-brand-600 disabled:opacity-50"
          >
            {loading ? "Sending OTP..." : "Send Reset OTP"}
          </button>
        </form>
      ) : (
        <form onSubmit={resetPass} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-foreground/75">6-Digit OTP</label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              required
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              placeholder="Enter 6-digit OTP"
              className="w-full rounded-xl border border-white/80 bg-white/80 py-2.5 pl-[0.3em] text-center font-mono text-lg font-bold tracking-[0.3em] text-brand-700 outline-none focus:border-brand-600 focus:bg-white sm:pl-[0.4em] sm:text-xl sm:tracking-[0.4em]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-foreground/75">New Password (min 6 chars)</label>
            <div className="relative">
              <input
                type={showPass ? "text" : "password"}
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password"
                className="w-full rounded-xl border border-white/80 bg-white/80 px-3.5 py-2.5 pr-14 text-sm outline-none focus:border-brand-600 focus:bg-white"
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
            disabled={loading}
            className="w-full rounded-full bg-brand-700 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-700/25 hover:bg-brand-600 disabled:opacity-50"
          >
            {loading ? "Resetting..." : "Update Password"}
          </button>
        </form>
      )}

      <p className="text-center text-xs text-foreground/70">
        Remembered your password?{" "}
        <Link href="/login" className="font-semibold text-brand-700 hover:underline">
          Back to Sign In
        </Link>
      </p>
    </div>
  );
}
