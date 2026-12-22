"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { trackContact } from "@/lib/metaPixel";
import type { ApiResponse } from "@/types";

export default function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    setSending(true);
    try {
      const res = await api<ApiResponse<null>>("/contact", { method: "POST", body: form });
      trackContact({
        subject: form.subject.trim() || "Contact Form",
        email: form.email.trim(),
        phone: form.phone.trim(),
      });
      setStatus({ type: "ok", text: res.message || "Thank you! Your message has been sent." });
      setForm({ name: "", email: "", phone: "", subject: "", message: "" });
    } catch (err) {
      setStatus({ type: "err", text: err instanceof Error ? err.message : "Could not send message" });
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="glass-surface space-y-4 rounded-3xl p-6 sm:p-8">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-brand-700 sm:text-3xl">Send Us a Message</h2>
        <p className="mt-1 text-xs text-foreground/65">
          Have a question about sizing, delivery, or an order? Write to us and we will reply as soon as possible.
        </p>
      </div>

      {status && (
        <div
          className={`rounded-xl px-4 py-3 text-xs font-semibold ${
            status.type === "ok"
              ? "border border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {status.text}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-foreground/70">Your Name *</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Full name"
            className="w-full rounded-xl border border-white/80 bg-white/80 px-3.5 py-2.5 text-sm outline-none focus:border-brand-600 focus:bg-white"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-foreground/70">Email Address *</label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-white/80 bg-white/80 px-3.5 py-2.5 text-sm outline-none focus:border-brand-600 focus:bg-white"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-foreground/70">Phone Number</label>
          <input
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="01XXXXXXXXX"
            className="w-full rounded-xl border border-white/80 bg-white/80 px-3.5 py-2.5 text-sm outline-none focus:border-brand-600 focus:bg-white"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-foreground/70">Subject</label>
          <input
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            placeholder="Order / Product / Exchange"
            className="w-full rounded-xl border border-white/80 bg-white/80 px-3.5 py-2.5 text-sm outline-none focus:border-brand-600 focus:bg-white"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-foreground/70">Message *</label>
          <textarea
            required
            rows={4}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            placeholder="Write your message here..."
            className="w-full rounded-xl border border-white/80 bg-white/80 px-3.5 py-2.5 text-sm outline-none focus:border-brand-600 focus:bg-white"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={sending}
        className="w-full rounded-full bg-brand-700 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-700/20 transition hover:bg-brand-600 disabled:opacity-50 sm:w-auto sm:px-10"
      >
        {sending ? "Sending..." : "Send Message"}
      </button>
    </form>
  );
}
