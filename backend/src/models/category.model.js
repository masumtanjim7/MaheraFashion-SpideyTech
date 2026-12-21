import mongoose from "mongoose";
import { imageSchema } from "./image.schema.js";
import { slugify } from "../utils/slugify.js";

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, unique: true, lowercase: true },
    description: String,
    image: { type: imageSchema, default: null },
    parent: { type: mongoose.Schema.Types.ObjectId, ref: "Category", default: null },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

categorySchema.pre("validate", function () {
  if (this.isModified("name") || !this.slug) this.slug = slugify(this.name);
});

export const Category = mongoose.model("Category", categorySchema);
