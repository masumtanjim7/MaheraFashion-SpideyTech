"use client";

import { useEffect, useState } from "react";
import type { SiteSettings } from "@/types";
import { getSiteSettings, updateSiteSettings } from "@/services/admin.service";
import ImageUploader from "@/components/admin/ImageUploader";
import {
  BookIcon,
  CreditCardIcon,
  ImageIcon,
  MegaphoneIcon,
  PhoneIcon,
  SparklesIcon,
  TruckIcon,
} from "@/components/ui/Icons";
import type { ComponentType, SVGProps } from "react";

type Tab = "brand" | "hero" | "promo" | "shipping" | "payment" | "about" | "contact";

const TABS: { id: Tab; label: string; Icon: ComponentType<SVGProps<SVGSVGElement>> }[] = [
  { id: "brand", label: "Brand & Top Bar", Icon: SparklesIcon },
  { id: "hero", label: "Hero Banner", Icon: ImageIcon },
  { id: "promo", label: "Promo Banner", Icon: MegaphoneIcon },
  { id: "shipping", label: "Delivery & Fees", Icon: TruckIcon },
  { id: "payment", label: "bKash / Nagad", Icon: CreditCardIcon },
  { id: "about", label: "About Us", Icon: BookIcon },
  { id: "contact", label: "Contact & Social", Icon: PhoneIcon },
];

const DEFAULT_ABOUT = {
  eyebrow: "Our Story",
  title: "Crafted with Love, Styled for You",
  story:
    "Welcome to Mahera Fashion — your trusted online destination for elegant Bangladeshi and modest women's wear.",
  mission:
    "To bring high-quality traditional and modern fashion directly to your home with a smooth, trustworthy shopping experience.",
  image: null,
};

const DEFAULT_PAYMENT = {
  bkashNumber: "01700-000001",
  bkashType: "Personal",
  bkashNote: "Send Money to this number and enter your Transaction ID or upload a screenshot below.",
  nagadNumber: "01800-000002",
  nagadType: "Personal",
  nagadNote: "Send Money to this number and enter your Transaction ID or upload a screenshot below.",
};

export default function AdminSettingsPage() {
  const [tab, setTab] = useState<Tab>("brand");
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const showToast = (type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    getSiteSettings()
      .then((res) =>
        setSettings({
          ...res.data,
          payment: { ...DEFAULT_PAYMENT, ...res.data.payment },
          about: { ...DEFAULT_ABOUT, ...res.data.about },
        })
      )
      .catch((e) => showToast("err", e.message || "Failed to load settings"))
      .finally(() => setLoading(false));
  }, []);

  const saveSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      const res = await updateSiteSettings(settings);
      setSettings(res.data);
      showToast("ok", "Settings saved! Homepage updated.");
    } catch (err) {
      showToast("err", err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !settings) {
    return <div className="h-64 animate-pulse rounded-2xl bg-white" />;
  }

  return (
    <div className="space-y-5">
      {toast && (
        <div
          className={`fixed inset-x-4 bottom-24 z-50 rounded-xl px-4 py-3 text-center text-sm font-medium text-white shadow-lg sm:inset-x-auto sm:right-5 sm:text-left lg:bottom-5 ${
            toast.type === "ok" ? "bg-emerald-600" : "bg-red-600"
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* Sub-section Tabs — horizontal app rail on mobile */}
      <div className="glass-surface flex gap-2 overflow-x-auto rounded-2xl p-2.5 no-scrollbar sm:flex-wrap sm:p-3">
        {TABS.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              tab === id
                ? "bg-brand-700 text-white shadow-xs"
                : "bg-white/70 text-brand-700 hover:bg-white"
            }`}
          >
            <Icon width={15} height={15} />
            {label}
          </button>
        ))}
      </div>

      {/* Active Section Form */}
      <form onSubmit={saveSection} className="space-y-5 rounded-2xl border border-brand-100 bg-white p-4 sm:p-6">
        {tab === "brand" && (
          <div className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-brand-700">Brand & Announcement Bar</h2>
            <ImageUploader
              label="Brand Logo (Optional override)"
              value={settings.logo ? [settings.logo] : []}
              onChange={(imgs) => setSettings({ ...settings, logo: imgs[0] ?? null })}
              folder="branding"
              preset="avatar"
              hint="Auto-optimized to 500x500 WebP. Leave empty to use default logo."
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground/70">Store Name</label>
                <input
                  value={settings.storeName}
                  onChange={(e) => setSettings({ ...settings, storeName: e.target.value })}
                  placeholder="Store name"
                  className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground/70">Tagline</label>
                <input
                  value={settings.tagline}
                  onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                  placeholder="Store tagline"
                  className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-foreground/70">Top Announcement Bar Text</label>
                <input
                  value={settings.announcement}
                  onChange={(e) => setSettings({ ...settings, announcement: e.target.value })}
                  placeholder="Announcement bar message"
                  className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>
            </div>
          </div>
        )}

        {tab === "hero" && (
          <div className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-brand-700">Homepage Hero Section</h2>
            <ImageUploader
              label="Hero Featured Image"
              value={settings.hero.image ? [settings.hero.image] : []}
              onChange={(imgs) =>
                setSettings({ ...settings, hero: { ...settings.hero, image: imgs[0] ?? null } })
              }
              folder="banners"
              preset="banner"
              hint="Auto-optimized to max 1600px WebP for fast page load"
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-foreground/70">Eyebrow Text</label>
                <input
                  value={settings.hero.eyebrow}
                  onChange={(e) => setSettings({ ...settings, hero: { ...settings.hero, eyebrow: e.target.value } })}
                  className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground/70">Headline Line 1</label>
                <input
                  value={settings.hero.title}
                  onChange={(e) => setSettings({ ...settings, hero: { ...settings.hero, title: e.target.value } })}
                  className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground/70">Gold Highlight Line 2</label>
                <input
                  value={settings.hero.highlight}
                  onChange={(e) => setSettings({ ...settings, hero: { ...settings.hero, highlight: e.target.value } })}
                  className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-foreground/70">Subtitle</label>
                <textarea
                  rows={2}
                  value={settings.hero.subtitle}
                  onChange={(e) => setSettings({ ...settings, hero: { ...settings.hero, subtitle: e.target.value } })}
                  className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground/70">Primary Button Text</label>
                <input
                  value={settings.hero.primaryCtaText}
                  onChange={(e) => setSettings({ ...settings, hero: { ...settings.hero, primaryCtaText: e.target.value } })}
                  className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground/70">Primary Button Link</label>
                <input
                  value={settings.hero.primaryCtaLink}
                  onChange={(e) => setSettings({ ...settings, hero: { ...settings.hero, primaryCtaLink: e.target.value } })}
                  className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground/70">Secondary Button Text</label>
                <input
                  value={settings.hero.secondaryCtaText}
                  onChange={(e) => setSettings({ ...settings, hero: { ...settings.hero, secondaryCtaText: e.target.value } })}
                  className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground/70">Secondary Button Link</label>
                <input
                  value={settings.hero.secondaryCtaLink}
                  onChange={(e) => setSettings({ ...settings, hero: { ...settings.hero, secondaryCtaLink: e.target.value } })}
                  className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>
            </div>
          </div>
        )}

        {tab === "promo" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-semibold text-brand-700">Promo / Offer Banner</h2>
              <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={settings.promo.isActive}
                  onChange={(e) => setSettings({ ...settings, promo: { ...settings.promo, isActive: e.target.checked } })}
                  className="h-4 w-4 accent-brand-700"
                />
                Show on Homepage
              </label>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-foreground/70">Eyebrow</label>
                <input
                  value={settings.promo.eyebrow}
                  onChange={(e) => setSettings({ ...settings, promo: { ...settings.promo, eyebrow: e.target.value } })}
                  className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground/70">Title</label>
                <input
                  value={settings.promo.title}
                  onChange={(e) => setSettings({ ...settings, promo: { ...settings.promo, title: e.target.value } })}
                  className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground/70">Highlight Text (e.g. 10% Off)</label>
                <input
                  value={settings.promo.highlight}
                  onChange={(e) => setSettings({ ...settings, promo: { ...settings.promo, highlight: e.target.value } })}
                  className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-foreground/70">Subtitle</label>
                <textarea
                  rows={2}
                  value={settings.promo.subtitle}
                  onChange={(e) => setSettings({ ...settings, promo: { ...settings.promo, subtitle: e.target.value } })}
                  className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground/70">Button Text</label>
                <input
                  value={settings.promo.buttonText}
                  onChange={(e) => setSettings({ ...settings, promo: { ...settings.promo, buttonText: e.target.value } })}
                  className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground/70">Button Link</label>
                <input
                  value={settings.promo.buttonLink}
                  onChange={(e) => setSettings({ ...settings, promo: { ...settings.promo, buttonLink: e.target.value } })}
                  className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>
            </div>
          </div>
        )}

        {tab === "shipping" && (
          <div className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-brand-700">Delivery & Shipping Charges</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground/70">Inside Dhaka (৳)</label>
                <input
                  type="number"
                  min="0"
                  value={settings.shipping.insideDhaka}
                  onChange={(e) =>
                    setSettings({ ...settings, shipping: { ...settings.shipping, insideDhaka: Number(e.target.value) } })
                  }
                  className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground/70">Outside Dhaka (৳)</label>
                <input
                  type="number"
                  min="0"
                  value={settings.shipping.outsideDhaka}
                  onChange={(e) =>
                    setSettings({ ...settings, shipping: { ...settings.shipping, outsideDhaka: Number(e.target.value) } })
                  }
                  className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground/70">Free Shipping Over (৳)</label>
                <input
                  type="number"
                  min="0"
                  value={settings.shipping.freeShippingThreshold}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      shipping: { ...settings.shipping, freeShippingThreshold: Number(e.target.value) },
                    })
                  }
                  className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>
            </div>
          </div>
        )}

        {tab === "payment" && (
          <div className="space-y-6">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-brand-700">bKash &amp; Nagad Payment Numbers</h2>
              <p className="mt-1 text-xs text-foreground/60">
                These account numbers and instructions are shown to customers who choose bKash or Nagad at checkout.
              </p>
            </div>

            {/* bKash */}
            <div className="space-y-3 rounded-2xl border border-pink-200 bg-pink-50/40 p-4">
              <p className="text-sm font-bold text-pink-700">bKash Account</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-foreground/70">bKash Number</label>
                  <input
                    value={settings.payment?.bkashNumber ?? ""}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        payment: { ...(settings.payment ?? DEFAULT_PAYMENT), bkashNumber: e.target.value },
                      })
                    }
                    placeholder="bKash account number"
                    className="w-full rounded-xl border border-pink-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-pink-600"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-foreground/70">Account Type</label>
                  <select
                    value={settings.payment?.bkashType ?? "Personal"}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        payment: { ...(settings.payment ?? DEFAULT_PAYMENT), bkashType: e.target.value },
                      })
                    }
                    className="w-full rounded-xl border border-pink-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-pink-600"
                  >
                    <option value="Personal">Personal (Send Money)</option>
                    <option value="Merchant">Merchant (Make Payment)</option>
                    <option value="Agent">Agent (Cash Out)</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-foreground/70">Customer Instruction</label>
                  <input
                    value={settings.payment?.bkashNote ?? ""}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        payment: { ...(settings.payment ?? DEFAULT_PAYMENT), bkashNote: e.target.value },
                      })
                    }
                    className="w-full rounded-xl border border-pink-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-pink-600"
                  />
                </div>
              </div>
            </div>

            {/* Nagad */}
            <div className="space-y-3 rounded-2xl border border-orange-200 bg-orange-50/40 p-4">
              <p className="text-sm font-bold text-orange-700">Nagad Account</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-foreground/70">Nagad Number</label>
                  <input
                    value={settings.payment?.nagadNumber ?? ""}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        payment: { ...(settings.payment ?? DEFAULT_PAYMENT), nagadNumber: e.target.value },
                      })
                    }
                    placeholder="Nagad account number"
                    className="w-full rounded-xl border border-orange-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-orange-600"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-foreground/70">Account Type</label>
                  <select
                    value={settings.payment?.nagadType ?? "Personal"}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        payment: { ...(settings.payment ?? DEFAULT_PAYMENT), nagadType: e.target.value },
                      })
                    }
                    className="w-full rounded-xl border border-orange-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-orange-600"
                  >
                    <option value="Personal">Personal (Send Money)</option>
                    <option value="Merchant">Merchant (Make Payment)</option>
                    <option value="Agent">Agent (Cash Out)</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-foreground/70">Customer Instruction</label>
                  <input
                    value={settings.payment?.nagadNote ?? ""}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        payment: { ...(settings.payment ?? DEFAULT_PAYMENT), nagadNote: e.target.value },
                      })
                    }
                    className="w-full rounded-xl border border-orange-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-orange-600"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === "about" && (
          <div className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-brand-700">About Us Page Content</h2>
            <p className="text-xs text-foreground/60">
              Change the About Us photo, brand story, mission, and social page links shown on /about.
            </p>

            <ImageUploader
              label="About Us Featured Photo"
              value={settings.about?.image ? [settings.about.image] : []}
              onChange={(imgs) =>
                setSettings({
                  ...settings,
                  about: { ...(settings.about ?? DEFAULT_ABOUT), image: imgs[0] ?? null },
                })
              }
              folder="about"
              preset="banner"
              hint="Auto-optimized to WebP & uploaded to Cloudinary (used on About Us page)"
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground/70">Eyebrow Label</label>
                <input
                  value={settings.about?.eyebrow ?? ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      about: { ...(settings.about ?? DEFAULT_ABOUT), eyebrow: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground/70">Headline</label>
                <input
                  value={settings.about?.title ?? ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      about: { ...(settings.about ?? DEFAULT_ABOUT), title: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-foreground/70">Brand Story</label>
                <textarea
                  rows={5}
                  value={settings.about?.story ?? ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      about: { ...(settings.about ?? DEFAULT_ABOUT), story: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-foreground/70">Our Mission</label>
                <textarea
                  rows={2}
                  value={settings.about?.mission ?? ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      about: { ...(settings.about ?? DEFAULT_ABOUT), mission: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground/70">Facebook Page URL (shown &amp; embedded on /about)</label>
                <input
                  value={settings.contact.facebook}
                  onChange={(e) => setSettings({ ...settings, contact: { ...settings.contact, facebook: e.target.value } })}
                  placeholder="Facebook page URL"
                  className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground/70">Instagram Account URL</label>
                <input
                  value={settings.contact.instagram}
                  onChange={(e) => setSettings({ ...settings, contact: { ...settings.contact, instagram: e.target.value } })}
                  placeholder="Instagram profile URL"
                  className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>
            </div>
          </div>
        )}

        {tab === "contact" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-2xl font-semibold text-brand-700">Contact, WhatsApp &amp; Social Links</h2>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">
                <input
                  type="checkbox"
                  checked={settings.contact.whatsappEnabled !== false}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      contact: { ...settings.contact, whatsappEnabled: e.target.checked },
                    })
                  }
                  className="h-4 w-4 accent-emerald-600"
                />
                Show Floating WhatsApp Button
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground/70">Phone</label>
                <input
                  value={settings.contact.phone}
                  onChange={(e) => setSettings({ ...settings, contact: { ...settings.contact, phone: e.target.value } })}
                  placeholder="Phone number"
                  className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground/70">
                  WhatsApp Number (used for floating button)
                </label>
                <input
                  value={settings.contact.whatsapp}
                  onChange={(e) => setSettings({ ...settings, contact: { ...settings.contact, whatsapp: e.target.value } })}
                  placeholder="WhatsApp phone number"
                  className="w-full rounded-xl border border-emerald-300 bg-emerald-50/30 px-3.5 py-2 text-sm outline-none focus:border-emerald-600"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-foreground/70">
                  WhatsApp Default Greeting Message
                </label>
                <input
                  value={settings.contact.whatsappMessage ?? ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      contact: { ...settings.contact, whatsappMessage: e.target.value },
                    })
                  }
                  placeholder="Default WhatsApp greeting message"
                  className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground/70">Support Email</label>
                <input
                  value={settings.contact.email}
                  onChange={(e) => setSettings({ ...settings, contact: { ...settings.contact, email: e.target.value } })}
                  placeholder="Support email address"
                  className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground/70">Address</label>
                <input
                  value={settings.contact.address}
                  onChange={(e) => setSettings({ ...settings, contact: { ...settings.contact, address: e.target.value } })}
                  placeholder="Store address"
                  className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground/70">Facebook URL</label>
                <input
                  value={settings.contact.facebook}
                  onChange={(e) => setSettings({ ...settings, contact: { ...settings.contact, facebook: e.target.value } })}
                  placeholder="Facebook page URL"
                  className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground/70">Instagram URL</label>
                <input
                  value={settings.contact.instagram}
                  onChange={(e) => setSettings({ ...settings, contact: { ...settings.contact, instagram: e.target.value } })}
                  placeholder="Instagram profile URL"
                  className="w-full rounded-xl border border-brand-200 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-end border-t border-brand-100 pt-4">
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-brand-700 px-7 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
