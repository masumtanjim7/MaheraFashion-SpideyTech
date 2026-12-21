import { Router } from "express";
import { protect, requireAdmin } from "../middlewares/auth.middleware.js";
import {
  getProducts,
  getProductById,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/product.controller.js";

const router = Router();

// Public
router.get("/", getProducts);
router.get("/id/:id", getProductById);
router.get("/:slug", getProductBySlug);

// Admin only
router.post("/", protect, requireAdmin, createProduct);
router.put("/:id", protect, requireAdmin, updateProduct);
router.delete("/:id", protect, requireAdmin, deleteProduct);

export default router;
