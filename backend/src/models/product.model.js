import mongoose from "mongoose";
import { imageSchema } from "./image.schema.js";
import { slugify } from "../utils/slugify.js";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, unique: true, lowercase: true },
    description: { type: String, required: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    brand: { type: String, default: "Mahera Fashion" },

    price: { type: Number, required: true, min: 0 }, // BDT
    discountPrice: { type: Number, min: 0, default: null },

    images: { type: [imageSchema], default: [] },
    sizes: { type: [String], default: [] },
    sizeChart: {
      enabled: { type: Boolean, default: false },
      unit: { type: String, default: "inches" },
      note: { type: String, default: "" },
      rows: {
        type: [
          new mongoose.Schema(
            {
              size: { type: String, required: true, trim: true },
              length: { type: String, default: "", trim: true },
              weight: { type: String, default: "", trim: true },
              chest: { type: String, default: "", trim: true },
            },
            { _id: false }
          ),
        ],
        default: [],
      },
    },
    colors: { type: [String], default: [] },
    fabric: String,

    stock: { type: Number, required: true, min: 0, default: 0 },
    sku: { type: String, unique: true, sparse: true },
    tags: { type: [String], default: [] },

    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },

    ratings: {
      average: { type: Number, default: 0, min: 0, max: 5 },
      count: { type: Number, default: 0 },
    },
    sold: { type: Number, default: 0 },
  },
  { timestamps: true }
);

productSchema.pre("validate", function () {
  if (this.isModified("name") || !this.slug) this.slug = slugify(this.name);
});

productSchema.index({ name: "text", description: "text", tags: "text" });

export const Product = mongoose.model("Product", productSchema);
