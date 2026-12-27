import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { DEFAULT_SETTINGS, fetchSiteSettingsSafe } from "@/services/settings.service";
import { CameraIcon, ReturnIcon, ShieldIcon, SparklesIcon, TruckIcon } from "@/components/ui/Icons";

import { env } from "@/lib/env";

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn about Mahera Fashion — our story, mission, and social community in Bangladesh.",
  alternates: { canonical: "/about" },
  openGraph: {
    type: "website",
    siteName: "Mahera Fashion",
    url: `${env.siteUrl}/about`,
    title: "About Us | Mahera Fashion",
    description: "Learn about Mahera Fashion — our story, mission, and social community in Bangladesh.",
    images: [{ url: `${env.siteUrl}/og-image.jpg`, width: 1200, height: 630, alt: "About Mahera Fashion" }],
  },
};

const extractHandle = (url: string, fallback: string) => {
  if (!url) return fallback;
  try {
    const u = new URL(url.startsWith("http") ? url : `https://${url}`);
    const seg = u.pathname.replace(/^\/+|\/+$/g, "").split("/")[0];
    return seg ? `@${seg}` : fallback;
  } catch {
    return fallback;
  }
};

const normalizeUrl = (url: string, fallback: string) => {
  const target = (url || fallback).trim();
  if (!target) return fallback;
  return target.startsWith("http") ? target : `https://${target}`;
};

async function AboutContent() {
  const settings = await fetchSiteSettingsSafe();
  const about = { ...DEFAULT_SETTINGS.about!, ...settings.about };
  const contact = { ...DEFAULT_SETTINGS.contact, ...settings.contact };

  const aboutImg = about.image?.url || "/brandlogo.jpg";
  const fbUrl = normalizeUrl(contact.facebook, "https://www.facebook.com/maherafashion");
  const igUrl = normalizeUrl(contact.instagram, "https://www.instagram.com/maherafashion");
  const fbHandle = extractHandle(fbUrl, "@maherafashion");
  const igHandle = extractHandle(igUrl, "@maherafashion");

  const fbEmbedSrc = `https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(
    fbUrl
  )}&tabs=timeline&width=500&height=420&small_header=false&adapt_container_width=true&hide_cover=false&show_facepile=true`;

  const storyParagraphs = (about.story || "")
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="mx-auto max-w-7xl space-y-14 px-4 py-10 sm:px-6 sm:py-14">
      {/* Hero Story Glass Card */}
      <section className="glass-surface relative overflow-hidden rounded-[2rem] p-6 sm:p-10 lg:p-14">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold-300/35 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-brand-200/50 blur-3xl" />

        <div className="relative grid items-center gap-10 lg:grid-cols-2">
          {/* Admin-changeable About Photo */}
          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -inset-2 -rotate-2 rounded-[2rem] bg-gradient-to-br from-brand-200/70 via-white/40 to-gold-300/70 blur-[2px]" />
            <div className="glass-card relative aspect-[4/5] overflow-hidden rounded-[2rem] p-2">
              <div className="relative h-full w-full overflow-hidden rounded-[1.5rem] bg-brand-100">
                <Image
                  src={aboutImg}
                  alt={settings.storeName || "Mahera Fashion"}
                  fill
                  sizes="(min-width: 1024px) 448px, 90vw"
                  priority
                  className="object-cover"
                />
              </div>
            </div>
          </div>

          {/* Story Text */}
          <div className="space-y-5">
            <span className="glass-pill inline-block rounded-full px-4 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-gold-600">
              {about.eyebrow}
            </span>
            <h1 className="font-serif text-4xl font-semibold leading-tight text-brand-700 sm:text-5xl">
              {about.title}
            </h1>

            <div className="space-y-4 text-sm leading-relaxed text-foreground/80 sm:text-base">
              {storyParagraphs.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>

            {about.mission && (
              <div className="glass-pill rounded-2xl p-4 sm:p-5">
                <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">Our Mission</p>
                <p className="mt-1.5 text-sm font-medium text-brand-700">{about.mission}</p>
              </div>
            )}

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/products"
                className="rounded-full bg-brand-700 px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-700/20 transition hover:bg-brand-600"
              >
                Explore Collection
              </Link>
              <Link
                href="/contact"
                className="glass-pill rounded-full px-7 py-3 text-sm font-semibold text-brand-700 transition hover:bg-white"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="space-y-6">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-600">Why Choose Us</p>
          <h2 className="mt-1 font-serif text-3xl font-semibold text-brand-700 sm:text-4xl">
            The Mahera Fashion Promise
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              Icon: SparklesIcon,
              title: "Handpicked Fabrics",
              desc: "We carefully inspect every saree, kurti, abaya, and three-piece for comfort and lasting quality.",
            },
            {
              Icon: TruckIcon,
              title: "All-Bangladesh Delivery",
              desc: "Fast home delivery inside Dhaka in 1–2 days and across all 64 districts in 3–5 days.",
            },
            {
              Icon: ReturnIcon,
              title: "Easy 7-Day Exchange",
              desc: "Wrong size or issue with your item? Our friendly support team makes exchange simple.",
            },
            {
              Icon: ShieldIcon,
              title: "Honest Pricing",
              desc: "Elegant fashion at fair prices with Cash on Delivery, bKash, and Nagad payment options.",
            },
          ].map(({ Icon, title, desc }) => (
            <div key={title} className="glass-card rounded-3xl p-6">
              <span className="glass-pill grid h-11 w-11 place-items-center rounded-2xl text-brand-600">
                <Icon width={20} height={20} />
              </span>
              <h3 className="mt-4 font-serif text-xl font-semibold text-brand-700">{title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-foreground/70 sm:text-sm">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Facebook Page & Instagram Showcase */}
      <section className="space-y-6">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-600">Join Our Community</p>
          <h2 className="mt-1 font-serif text-3xl font-semibold text-brand-700 sm:text-4xl">
            Follow Us on Facebook &amp; Instagram
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-foreground/65">
            See our latest arrivals, styling ideas, live updates, and exclusive festive offers on social media.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Facebook Page Live View Card */}
          <div className="glass-surface flex min-w-0 flex-col justify-between overflow-hidden rounded-3xl p-4 sm:p-6">
            <div>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#1877F2] text-white shadow-sm">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.6 1.6-1.6h1.7V3.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.2v2.4H7.5v3.2h2.7V21h3.3Z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-serif text-2xl font-semibold leading-none text-brand-700">Facebook Page</h3>
                    <p className="mt-1 text-xs text-foreground/60">{fbHandle}</p>
                  </div>
                </div>
                <a
                  href={fbUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-[#1877F2] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-90"
                >
                  Visit Page ↗
                </a>
              </div>

              {/* Official Facebook Page Plugin Embed */}
              <div className="overflow-hidden rounded-2xl border border-white/80 bg-white/80">
                <iframe
                  title="Mahera Fashion Facebook Page"
                  src={fbEmbedSrc}
                  width="100%"
                  height="400"
                  className="w-full border-0"
                  scrolling="no"
                  allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                  loading="lazy"
                />
              </div>
            </div>

            <p className="mt-3 text-center text-[11px] text-foreground/55">
              If the live feed doesn&apos;t load in your browser, click <b>Visit Page ↗</b> to view directly on Facebook.
            </p>
          </div>

          {/* Instagram Account Showcase Card */}
          <div className="glass-surface flex min-w-0 flex-col justify-between rounded-3xl p-4 sm:p-6">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] text-white shadow-sm">
                    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="3" width="18" height="18" rx="5" />
                      <circle cx="12" cy="12" r="4" />
                      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-serif text-2xl font-semibold leading-none text-brand-700">Instagram</h3>
                    <p className="mt-1 text-xs text-foreground/60">{igHandle}</p>
                  </div>
                </div>
                <a
                  href={igUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-gradient-to-r from-[#ee2a7b] to-[#6228d7] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-90"
                >
                  View Instagram ↗
                </a>
              </div>

              {/* Instagram Profile Glass Preview */}
              <div className="rounded-2xl border border-white/80 bg-white/65 p-5">
                <div className="flex items-center gap-4">
                  <div className="rounded-full bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] p-0.5">
                    <div className="relative h-16 w-16 overflow-hidden rounded-full border-2 border-white">
                      <Image src="/brandlogo.jpg" alt="Mahera Fashion Instagram" fill sizes="64px" className="object-cover" />
                    </div>
                  </div>
                  <div>
                    <p className="font-serif text-xl font-semibold text-brand-700">{settings.storeName}</p>
                    <p className="text-xs font-medium text-foreground/60">{igHandle}</p>
                    <p className="mt-1 text-xs text-foreground/75">{settings.tagline}</p>
                  </div>
                </div>

                <p className="mt-4 text-xs leading-relaxed text-foreground/75">
                  Follow us on Instagram for daily outfit inspiration, close-up fabric videos, festive reels, and
                  behind-the-scenes looks at our newest sarees, kurtis, abayas, and bridal collections.
                </p>

                <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-2.5">
                  {["Saree Reels", "New Arrivals", "Festive Lookbook"].map((tag) => (
                    <a
                      key={tag}
                      href={igUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="glass-card flex aspect-square flex-col items-center justify-center rounded-2xl p-2 text-center text-[11px] font-semibold leading-tight text-brand-700 hover:text-brand-600 sm:p-3 sm:text-xs"
                    >
                      <CameraIcon width={18} height={18} className="text-gold-600 sm:h-5 sm:w-5" />
                      <span className="mt-1.5 sm:mt-2">{tag}</span>
                    </a>
                  ))}
                </div>
              </div>
            </div>

            <a
              href={igUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 block w-full rounded-full bg-brand-700 py-3 text-center text-sm font-semibold text-white shadow-md transition hover:bg-brand-600"
            >
              Follow {igHandle} on Instagram ↗
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function AboutPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="glass-surface h-96 animate-pulse rounded-[2rem]" />
        </div>
      }
    >
      <AboutContent />
    </Suspense>
  );
}
