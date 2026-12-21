import { getSiteSettings } from "@/services/admin.service";
import type { SiteSettings } from "@/types";

export const DEFAULT_SETTINGS: SiteSettings = {
  storeName: "Mahera Fashion",
  tagline: "Stay Stylish, Stay Confident",
  announcement: "Dhaka-r bhitore delivery ৳60 · Sara Bangladesh e Cash on Delivery",
  logo: null,
  hero: {
    eyebrow: "Winter Eid Collection 2026",
    title: "Stay Stylish,",
    highlight: "Stay Confident",
    subtitle: "Dhakai Jamdani theke Dubai style Abaya — handpicked fabric ar elegant design, shudhu apnar jonno.",
    primaryCtaText: "Shop Now",
    primaryCtaLink: "/products",
    secondaryCtaText: "Explore Sarees",
    secondaryCtaLink: "/products?category=saree",
    image: null,
  },
  promo: {
    isActive: true,
    eyebrow: "Limited Time",
    title: "Bridal Collection e",
    highlight: "10% Off",
    subtitle: "Lehenga ar Benarasi saree te special discount — stock thakte thakte order korun.",
    buttonText: "Shop Bridal",
    buttonLink: "/products?category=lehenga",
  },
  shipping: { insideDhaka: 60, outsideDhaka: 120, freeShippingThreshold: 5000 },
  payment: {
    bkashNumber: "01700-000001",
    bkashType: "Personal",
    bkashNote: "Send Money kore apnar Transaction ID ba Screenshot niche din.",
    nagadNumber: "01800-000002",
    nagadType: "Personal",
    nagadNote: "Send Money kore apnar Transaction ID ba Screenshot niche din.",
  },
  contact: {
    phone: "+880 1700-000000",
    whatsapp: "+880 1700-000000",
    email: "support@maherafashion.com",
    address: "Dhanmondi, Dhaka, Bangladesh",
    facebook: "",
    instagram: "",
  },
};

export async function fetchSiteSettingsSafe(): Promise<SiteSettings> {
  try {
    const res = await getSiteSettings();
    return res.data ?? DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}
