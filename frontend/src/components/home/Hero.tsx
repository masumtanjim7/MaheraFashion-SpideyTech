import Image from "next/image";
import Link from "next/link";
import { fetchSiteSettingsSafe } from "@/services/settings.service";

export default async function Hero() {
  const { hero } = await fetchSiteSettingsSafe();
  const heroImg = hero.image?.url || "/brandlogo.jpg";

  return (
    <section className="relative overflow-hidden px-4 pt-4 sm:px-6 sm:pt-10">
      <div className="glass-surface relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] p-5 sm:p-10 lg:p-14">
        {/* Ambient luminous glows inside the glass hero */}
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold-300/35 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-brand-200/50 blur-3xl" />

        <div className="relative grid items-center gap-6 sm:gap-8 md:grid-cols-2 lg:gap-12">
          <div className="order-2 md:order-1">
            <span className="glass-pill inline-block rounded-full px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-600 sm:text-[11px] sm:tracking-[0.22em]">
              {hero.eyebrow}
            </span>

            <h1 className="mt-3.5 font-serif text-[2.15rem] font-semibold leading-[1.06] text-brand-700 sm:mt-4 sm:text-6xl lg:text-7xl">
              {hero.title}
              <br />
              <span className="text-gold-500">{hero.highlight}</span>
            </h1>

            <p className="mt-3.5 max-w-md text-sm leading-relaxed text-foreground/75 sm:mt-4 sm:text-base">
              {hero.subtitle}
            </p>

            <div className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-8 sm:flex sm:flex-wrap sm:gap-3">
              <Link
                href={hero.primaryCtaLink || "/products"}
                className="flex items-center justify-center whitespace-nowrap rounded-full bg-brand-700 px-4 py-3 text-center text-xs font-semibold text-white shadow-lg shadow-brand-700/25 transition hover:bg-brand-600 active:scale-[0.98] sm:px-8 sm:text-sm"
              >
                {hero.primaryCtaText || "Shop Now"}
              </Link>
              <Link
                href={hero.secondaryCtaLink || "/products?category=saree"}
                className="glass-pill flex items-center justify-center whitespace-nowrap rounded-full px-4 py-3 text-center text-xs font-semibold text-brand-700 transition hover:bg-white active:scale-[0.98] sm:px-8 sm:text-sm"
              >
                {hero.secondaryCtaText || "Explore Sarees"}
              </Link>
            </div>

            <dl className="mt-6 grid grid-cols-3 gap-2 sm:mt-10 sm:max-w-md sm:gap-3">
              {[
                ["100%", "Authentic"],
                ["64", "Districts"],
                ["7-Day", "Exchange"],
              ].map(([n, l]) => (
                <div key={l} className="glass-pill rounded-2xl px-2 py-2 text-center sm:px-3 sm:py-2.5 sm:text-left">
                  <dt className="font-serif text-xl font-semibold text-brand-700 sm:text-3xl">{n}</dt>
                  <dd className="text-[10px] text-foreground/65 sm:text-[11px]">{l}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative order-1 mx-auto w-full max-w-[260px] sm:max-w-sm md:order-2 md:max-w-md">
            <div className="absolute -inset-2 rotate-3 rounded-[2rem] bg-gradient-to-br from-gold-300/70 via-white/40 to-brand-200/70 blur-[2px]" />
            <div className="glass-card relative aspect-square overflow-hidden rounded-[2rem] p-2">
              <div className="relative h-full w-full overflow-hidden rounded-[1.5rem]">
                <Image
                  src={heroImg}
                  alt="Mahera Fashion"
                  fill
                  sizes="(min-width: 768px) 448px, 280px"
                  priority
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
