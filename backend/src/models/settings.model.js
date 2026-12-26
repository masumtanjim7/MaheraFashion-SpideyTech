import mongoose from "mongoose";
import { imageSchema } from "./image.schema.js";

const siteSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true, default: "default" },
    storeName: { type: String, default: "Mahera Fashion" },
    tagline: { type: String, default: "Stay Stylish, Stay Confident" },
    announcement: {
      type: String,
      default: "Inside Dhaka delivery ৳60 · Cash on Delivery across Bangladesh",
    },
    logo: { type: imageSchema, default: null },

    hero: {
      eyebrow: { type: String, default: "Winter & Eid Collection 2026" },
      title: { type: String, default: "Stay Stylish," },
      highlight: { type: String, default: "Stay Confident" },
      subtitle: {
        type: String,
        default:
          "From timeless Dhakai Jamdani to modern Dubai-style Abayas — handpicked fabrics and refined designs made just for you.",
      },
      primaryCtaText: { type: String, default: "Shop Now" },
      primaryCtaLink: { type: String, default: "/products" },
      secondaryCtaText: { type: String, default: "Explore Sarees" },
      secondaryCtaLink: { type: String, default: "/products?category=saree" },
      image: { type: imageSchema, default: null },
    },

    promo: {
      isActive: { type: Boolean, default: true },
      eyebrow: { type: String, default: "Limited Time Offer" },
      title: { type: String, default: "Bridal Collection" },
      highlight: { type: String, default: "10% Off" },
      subtitle: {
        type: String,
        default: "Enjoy special savings on our signature lehengas and Benarasi sarees while stocks last.",
      },
      buttonText: { type: String, default: "Shop Bridal" },
      buttonLink: { type: String, default: "/products?category=lehenga" },
    },

    shipping: {
      insideDhaka: { type: Number, default: 60 },
      outsideDhaka: { type: Number, default: 120 },
      freeShippingThreshold: { type: Number, default: 5000 },
    },

    payment: {
      bkashNumber: { type: String, default: "01700-000001" },
      bkashType: { type: String, default: "Personal" },
      bkashNote: {
        type: String,
        default: "Send Money to this number and enter your Transaction ID or upload a screenshot below.",
      },
      nagadNumber: { type: String, default: "01800-000002" },
      nagadType: { type: String, default: "Personal" },
      nagadNote: {
        type: String,
        default: "Send Money to this number and enter your Transaction ID or upload a screenshot below.",
      },
    },

    contact: {
      phone: { type: String, default: "+880 1700-000000" },
      whatsapp: { type: String, default: "+880 1700-000000" },
      whatsappEnabled: { type: Boolean, default: true },
      whatsappMessage: {
        type: String,
        default: "Hello Mahera Fashion! I would like to inquire about your collection.",
      },
      email: { type: String, default: "support@maherafashion.com" },
      address: { type: String, default: "Dhanmondi, Dhaka, Bangladesh" },
      facebook: { type: String, default: "https://www.facebook.com/maherafashion" },
      instagram: { type: String, default: "https://www.instagram.com/maherafashion" },
    },

    about: {
      eyebrow: { type: String, default: "Our Story" },
      title: { type: String, default: "Crafted with Love, Styled for You" },
      story: {
        type: String,
        default:
          "Welcome to Mahera Fashion — your trusted online destination for elegant Bangladeshi and modest women's wear. From timeless Dhakai Jamdani and Rajshahi Silk sarees to graceful abayas, comfortable kurtis, three pieces, and bridal lehengas, every piece is handpicked with care.\n\nWe believe every woman deserves to feel stylish, comfortable, and confident without overpaying. That is why we focus on authentic fabrics, neat finishing, honest pricing, and fast doorstep delivery across all 64 districts of Bangladesh.",
      },
      mission: {
        type: String,
        default:
          "To bring high-quality traditional and modern fashion directly to your home with a smooth, trustworthy shopping experience.",
      },
      image: { type: imageSchema, default: null },
    },
  },
  { timestamps: true }
);

export const SiteSettings = mongoose.model("SiteSettings", siteSettingsSchema);
