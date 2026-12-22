import { SiteSettings } from "../models/index.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { deleteFromCloudinary } from "../services/cloudinary.service.js";

const getOrCreateSettings = async () => {
  let settings = await SiteSettings.findOne({ key: "default" });
  if (!settings) settings = await SiteSettings.create({ key: "default" });
  return settings;
};

// GET /api/v1/settings
export const getSettings = asyncHandler(async (req, res) => {
  const settings = await getOrCreateSettings();
  res.json({ success: true, data: settings });
});

// PUT /api/v1/settings
export const updateSettings = asyncHandler(async (req, res) => {
  const settings = await getOrCreateSettings();
  const { storeName, tagline, announcement, logo, hero, promo, shipping, payment, contact, about } = req.body;

  if (storeName !== undefined) settings.storeName = storeName;
  if (tagline !== undefined) settings.tagline = tagline;
  if (announcement !== undefined) settings.announcement = announcement;

  if (logo !== undefined) {
    if (settings.logo?.publicId && settings.logo.publicId !== logo?.publicId) {
      deleteFromCloudinary(settings.logo.publicId);
    }
    settings.logo = logo;
  }

  if (hero) {
    if (hero.image !== undefined && settings.hero?.image?.publicId && settings.hero.image.publicId !== hero.image?.publicId) {
      deleteFromCloudinary(settings.hero.image.publicId);
    }
    settings.hero = { ...settings.hero.toObject(), ...hero };
  }

  if (promo) settings.promo = { ...settings.promo.toObject(), ...promo };
  if (shipping) settings.shipping = { ...settings.shipping.toObject(), ...shipping };
  if (payment) settings.payment = { ...settings.payment.toObject(), ...payment };
  if (contact) settings.contact = { ...settings.contact.toObject(), ...contact };
  if (about) {
    if (
      about.image !== undefined &&
      settings.about?.image?.publicId &&
      settings.about.image.publicId !== about.image?.publicId
    ) {
      deleteFromCloudinary(settings.about.image.publicId);
    }
    settings.about = { ...settings.about.toObject(), ...about };
  }

  await settings.save();
  res.json({ success: true, data: settings });
});
