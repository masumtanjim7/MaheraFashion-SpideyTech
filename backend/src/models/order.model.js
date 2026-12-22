import mongoose from "mongoose";
import { imageSchema } from "./image.schema.js";

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true },
    image: String,
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
    size: String,
    color: String,
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    items: { type: [orderItemSchema], required: true },

    shippingAddress: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      division: String,
      district: String,
      area: String,
      addressLine: { type: String, required: true },
    },

    paymentMethod: { type: String, enum: ["cod", "bkash", "nagad", "card"], default: "cod" },
    paymentStatus: { type: String, enum: ["pending", "paid", "failed", "refunded"], default: "pending" },
    paymentProof: {
      senderNumber: { type: String, default: "" },
      transactionId: { type: String, default: "" },
      screenshot: { type: imageSchema, default: null },
    },
    orderStatus: {
      type: String,
      enum: ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"],
      default: "pending",
    },
    courier: {
      provider: {
        type: String,
        enum: ["", "steadfast", "pathao", "sundarban", "redx", "own"],
        default: "",
      },
      consignmentId: { type: String, default: "" },
      trackingCode: { type: String, default: "" },
      note: { type: String, default: "" },
    },

    subtotal: { type: Number, required: true },
    shippingFee: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    total: { type: Number, required: true },
    note: String,
  },
  { timestamps: true }
);

orderSchema.pre("validate", function () {
  if (!this.orderNumber) {
    this.orderNumber = `MF-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 1000)}`;
  }
});

export const Order = mongoose.model("Order", orderSchema);
