import { Suspense } from "react";
import type { Metadata } from "next";
import { fetchSiteSettingsSafe } from "@/services/settings.service";
import ContactForm from "@/components/shop/ContactForm";
import { MailIcon, MapPinIcon, MessageIcon, PhoneIcon } from "@/components/ui/Icons";

import { env } from "@/lib/env";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch with Mahera Fashion via phone, WhatsApp, email, or our contact form.",
  alternates: { canonical: "/contact" },
  openGraph: {
    type: "website",
    siteName: "Mahera Fashion",
    url: `${env.siteUrl}/contact`,
    title: "Contact Us | Mahera Fashion",
    description: "Reach Mahera Fashion anytime via phone, WhatsApp, or email for orders and sizing support.",
    images: [{ url: `${env.siteUrl}/og-image.jpg`, width: 1200, height: 630, alt: "Contact Mahera Fashion" }],
  },
};

async function ContactContent() {
  const { contact } = await fetchSiteSettingsSafe();
  const waDigits = (contact.whatsapp || contact.phone || "").replace(/\D/g, "");
  const waHref = waDigits ? `https://wa.me/${waDigits.startsWith("88") ? waDigits : `88${waDigits}`}` : "#";

  const cards = [
    {
      Icon: PhoneIcon,
      label: "Phone",
      value: contact.phone,
      href: `tel:${contact.phone.replace(/\s+/g, "")}`,
      hint: "Sat – Thu, 10:00 AM – 10:00 PM",
    },
    {
      Icon: MessageIcon,
      label: "WhatsApp",
      value: contact.whatsapp || contact.phone,
      href: waHref,
      hint: "Fast reply for orders & sizing",
    },
    {
      Icon: MailIcon,
      label: "Email",
      value: contact.email,
      href: `mailto:${contact.email}`,
      hint: "We usually reply within 24 hours",
    },
    {
      Icon: MapPinIcon,
      label: "Location",
      value: contact.address,
      href: "",
      hint: "Online delivery all over Bangladesh",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6 sm:py-14">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-600">We&apos;re Here to Help</p>
        <h1 className="mt-1 font-serif text-4xl font-semibold text-brand-700 sm:text-5xl">Contact Mahera Fashion</h1>
        <p className="mx-auto mt-2 max-w-lg text-sm text-foreground/70">
          Need help choosing a size, tracking an order, or asking about a fabric? Reach out anytime — we love hearing
          from you.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ Icon, label, value, href, hint }) => {
          const inner = (
            <>
              <span className="glass-pill grid h-11 w-11 place-items-center rounded-2xl text-brand-600">
                <Icon width={20} height={20} />
              </span>
              <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-gold-600">{label}</p>
              <p className="mt-1 break-words font-semibold text-brand-700">{value}</p>
              <p className="mt-1 text-xs text-foreground/60">{hint}</p>
            </>
          );
          return href ? (
            <a
              key={label}
              href={href}
              target={href.startsWith("http") ? "_blank" : undefined}
              rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
              className="glass-card block rounded-3xl p-5"
            >
              {inner}
            </a>
          ) : (
            <div key={label} className="glass-card rounded-3xl p-5">
              {inner}
            </div>
          );
        })}
      </div>

      <ContactForm />
    </div>
  );
}

export default function ContactPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="glass-surface h-80 animate-pulse rounded-3xl" />
        </div>
      }
    >
      <ContactContent />
    </Suspense>
  );
}
