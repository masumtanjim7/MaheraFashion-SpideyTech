import Link from "next/link";
import { fetchSiteSettingsSafe } from "@/services/settings.service";

export default async function PromoBanner() {
  const { promo } = await fetchSiteSettingsSafe();
  if (!promo.isActive) return null;

  return (
    <div className="glass-dark relative overflow-hidden rounded-[2rem] px-6 py-12 text-center sm:px-16 sm:py-14">
      <div className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-gold-500/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-10 h-72 w-72 rounded-full bg-brand-500/40 blur-3xl" />
      <span className="relative inline-block rounded-full border border-gold-300/35 bg-white/10 px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-300 backdrop-blur-md">
        {promo.eyebrow}
      </span>
      <h3 className="relative mt-4 font-serif text-3xl font-semibold text-white sm:text-5xl">
        {promo.title} <span className="text-gold-300">{promo.highlight}</span>
      </h3>
      <p className="relative mx-auto mt-3 max-w-lg text-sm text-brand-100/90">{promo.subtitle}</p>
      <Link
        href={promo.buttonLink || "/products"}
        className="relative mt-7 inline-block rounded-full bg-gold-500 px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-black/20 transition hover:bg-gold-600 active:scale-95"
      >
        {promo.buttonText || "Shop Now"}
      </Link>
    </div>
  );
}
