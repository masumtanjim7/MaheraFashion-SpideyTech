import { Router } from "express";
import { protect, requireAdmin } from "../middlewares/auth.middleware.js";
import {
  getUsers,
  updateUser,
  updateMyProfile,
  addAddress,
  deleteAddress,
  setDefaultAddress,
  getMyWishlist,
  toggleWishlist,
  syncWishlist,
} from "../controllers/user.controller.js";

const router = Router();

// Customer self-service routes
router.patch("/me/profile", protect, updateMyProfile);
router.post("/me/addresses", protect, addAddress);
router.delete("/me/addresses/:addressId", protect, deleteAddress);
router.patch("/me/addresses/:addressId/default", protect, setDefaultAddress);
router.get("/me/wishlist", protect, getMyWishlist);
router.post("/me/wishlist/toggle", protect, toggleWishlist);
router.post("/me/wishlist/sync", protect, syncWishlist);

// Admin routes
router.get("/", protect, requireAdmin, getUsers);
router.patch("/:id", protect, requireAdmin, updateUser);

export default router;
