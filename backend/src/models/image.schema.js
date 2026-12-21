import mongoose from "mongoose";

// Reusable sub-schema for Cloudinary images
export const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: null },
  },
  { _id: false }
);
