import { Router } from "express";
import { optionalAuth, protect, requireAdmin } from "../middlewares/auth.middleware.js";
import {
  createOrder,
  getMyOrders,
  trackOrder,
  getOrders,
  getOrderById,
  updateOrder,
  deleteOrder,
} from "../controllers/order.controller.js";

const router = Router();

// Public / customer
router.post("/", optionalAuth, createOrder);
router.post("/track", trackOrder);
router.get("/my", protect, getMyOrders);

// Admin
router.get("/", protect, requireAdmin, getOrders);
router.get("/:id", protect, requireAdmin, getOrderById);
router.patch("/:id", protect, requireAdmin, updateOrder);
router.delete("/:id", protect, requireAdmin, deleteOrder);

export default router;
