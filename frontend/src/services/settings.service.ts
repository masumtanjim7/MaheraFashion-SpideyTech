import { getSiteSettings } from "@/services/admin.service";
import type { SiteSettings } from "@/types";

export const DEFAULT_SETTINGS: SiteSettings = {
  storeName: "Mahera Fashion",
  tagline: "Stay Stylish, Stay Confident",
  announcement: "Inside Dhaka delivery ৳60 · Cash on Delivery across Bangladesh",
  logo: null,
  hero: {
    eyebrow: "Winter & Eid Collection 2026",
    title: "Stay Stylish,",
    highlight: "Stay Confident",
    subtitle:
      "From timeless Dhakai Jamdani to modern Dubai-style Abayas — handpicked fabrics and refined designs made just for you.",
    primaryCtaText: "Shop Now",
    primaryCtaLink: "/products",
    secondaryCtaText: "Explore Sarees",
    secondaryCtaLink: "/products?category=saree",
    image: null,
  },
  promo: {
    isActive: true,
    eyebrow: "Limited Time Offer",
    title: "Bridal Collection",
    highlight: "10% Off",
    subtitle: "Enjoy special savings on our signature lehengas and Benarasi sarees while stocks last.",
    buttonText: "Shop Bridal",
    buttonLink: "/products?category=lehenga",
  },
  shipping: { insideDhaka: 60, outsideDhaka: 120, freeShippingThreshold: 5000 },
  payment: {
    bkashNumber: "01700-000001",
    bkashType: "Personal",
    bkashNote: "Send Money to this number and enter your Transaction ID or upload a screenshot below.",
    nagadNumber: "01800-000002",
    nagadType: "Personal",
    nagadNote: "Send Money to this number and enter your Transaction ID or upload a screenshot below.",
  },
  contact: {
    phone: "+880 1700-000000",
    whatsapp: "+880 1700-000000",
    whatsappEnabled: true,
    whatsappMessage: "Hello Mahera Fashion! I would like to inquire about your collection.",
    email: "support@maherafashion.com",
    address: "Dhanmondi, Dhaka, Bangladesh",
    facebook: "https://www.facebook.com/maherafashion",
    instagram: "https://www.instagram.com/maherafashion",
  },
  about: {
    eyebrow: "Our Story",
    title: "Crafted with Love, Styled for You",
    story:
      "Welcome to Mahera Fashion — your trusted online destination for elegant Bangladeshi and modest women's wear. From timeless Dhakai Jamdani and Rajshahi Silk sarees to graceful abayas, comfortable kurtis, three pieces, and bridal lehengas, every piece is handpicked with care.\n\nWe believe every woman deserves to feel stylish, comfortable, and confident without overpaying. That is why we focus on authentic fabrics, neat finishing, honest pricing, and fast doorstep delivery across all 64 districts of Bangladesh.",
    mission:
      "To bring high-quality traditional and modern fashion directly to your home with a smooth, trustworthy shopping experience.",
    image: null,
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
