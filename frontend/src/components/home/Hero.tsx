import Image from "next/image";
import Link from "next/link";
import { fetchSiteSettingsSafe } from "@/services/settings.service";

export default async function Hero() {
  const { hero } = await fetchSiteSettingsSafe();
  const heroImg = hero.image?.url || "/brandlogo.jpg";

  return (
    <section className="relative overflow-hidden px-4 pt-5 sm:px-6 sm:pt-10">
      <div className="glass-surface relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] p-6 sm:p-10 lg:p-14">
        {/* Ambient luminous glows inside the glass hero */}
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold-300/35 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-brand-200/50 blur-3xl" />

        <div className="relative grid items-center gap-8 md:grid-cols-2 lg:gap-12">
          <div className="order-2 md:order-1">
            <span className="glass-pill inline-block rounded-full px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600">
              {hero.eyebrow}
            </span>

            <h1 className="mt-4 font-serif text-4xl font-semibold leading-[1.06] text-brand-700 sm:text-6xl lg:text-7xl">
              {hero.title}
              <br />
              <span className="text-gold-500">{hero.highlight}</span>
            </h1>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-foreground/75 sm:text-base">
              {hero.subtitle}
            </p>

            <div className="mt-6 flex flex-wrap gap-3 sm:mt-8">
              <Link
                href={hero.primaryCtaLink || "/products"}
                className="flex-1 rounded-full bg-brand-700 px-6 py-3 text-center text-sm font-semibold text-white shadow-lg shadow-brand-700/25 transition hover:bg-brand-600 active:scale-[0.98] sm:flex-none sm:px-8"
              >
                {hero.primaryCtaText || "Shop Now"}
              </Link>
              <Link
                href={hero.secondaryCtaLink || "/products?category=saree"}
                className="glass-pill flex-1 rounded-full px-6 py-3 text-center text-sm font-semibold text-brand-700 transition hover:bg-white active:scale-[0.98] sm:flex-none sm:px-8"
              >
                {hero.secondaryCtaText || "Explore Sarees"}
              </Link>
            </div>

            <dl className="mt-7 grid grid-cols-3 gap-2.5 sm:mt-10 sm:max-w-md sm:gap-3">
              {[
                ["100%", "Authentic"],
                ["64", "Districts"],
                ["7-Day", "Exchange"],
              ].map(([n, l]) => (
                <div key={l} className="glass-pill rounded-2xl px-3 py-2.5 text-center sm:text-left">
                  <dt className="font-serif text-2xl font-semibold text-brand-700 sm:text-3xl">{n}</dt>
                  <dd className="text-[11px] text-foreground/65">{l}</dd>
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
