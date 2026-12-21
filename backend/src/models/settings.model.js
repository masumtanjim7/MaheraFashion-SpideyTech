import mongoose from "mongoose";
import { imageSchema } from "./image.schema.js";

const siteSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true, default: "default" },
    storeName: { type: String, default: "Mahera Fashion" },
    tagline: { type: String, default: "Stay Stylish, Stay Confident" },
    announcement: {
      type: String,
      default: "Dhaka-r bhitore delivery ৳60 · Sara Bangladesh e Cash on Delivery",
    },
    logo: { type: imageSchema, default: null },

    hero: {
      eyebrow: { type: String, default: "Winter Eid Collection 2026" },
      title: { type: String, default: "Stay Stylish," },
      highlight: { type: String, default: "Stay Confident" },
      subtitle: {
        type: String,
        default: "Dhakai Jamdani theke Dubai style Abaya — handpicked fabric ar elegant design, shudhu apnar jonno.",
      },
      primaryCtaText: { type: String, default: "Shop Now" },
      primaryCtaLink: { type: String, default: "/products" },
      secondaryCtaText: { type: String, default: "Explore Sarees" },
      secondaryCtaLink: { type: String, default: "/products?category=saree" },
      image: { type: imageSchema, default: null },
    },

    promo: {
      isActive: { type: Boolean, default: true },
      eyebrow: { type: String, default: "Limited Time" },
      title: { type: String, default: "Bridal Collection e" },
      highlight: { type: String, default: "10% Off" },
      subtitle: {
        type: String,
        default: "Lehenga ar Benarasi saree te special discount — stock thakte thakte order korun.",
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
      bkashNote: { type: String, default: "Send Money kore apnar Transaction ID ba Screenshot niche din." },
      nagadNumber: { type: String, default: "01800-000002" },
      nagadType: { type: String, default: "Personal" },
      nagadNote: { type: String, default: "Send Money kore apnar Transaction ID ba Screenshot niche din." },
    },

    contact: {
      phone: { type: String, default: "+880 1700-000000" },
      whatsapp: { type: String, default: "+880 1700-000000" },
      email: { type: String, default: "support@maherafashion.com" },
      address: { type: String, default: "Dhanmondi, Dhaka, Bangladesh" },
      facebook: { type: String, default: "" },
      instagram: { type: String, default: "" },
    },
  },
  { timestamps: true }
);

export const SiteSettings = mongoose.model("SiteSettings", siteSettingsSchema);
