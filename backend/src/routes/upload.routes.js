import { Router } from "express";
import rateLimit from "express-rate-limit";
import { protect, requireAdmin } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/upload.middleware.js";
import { uploadSingleImage, uploadMultipleImages, deleteImage } from "../controllers/upload.controller.js";
import { uploadToCloudinary } from "../services/cloudinary.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";

const router = Router();

const proofLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, message: "Too many uploads, please try again later" },
});

// Public customer payment screenshot upload (rate-limited, optimized WebP -> payment-proofs folder)
router.post(
  "/payment-proof",
  proofLimiter,
  upload.single("image"),
  asyncHandler(async (req, res) => {
    if (!req.file) throw new ApiError(400, "No screenshot file provided");
    const uploaded = await uploadToCloudinary(req.file.buffer, "payment-proofs", "product");
    res.status(201).json({ success: true, data: uploaded });
  })
);

// Admin-only uploads
router.post("/single", protect, requireAdmin, upload.single("image"), uploadSingleImage);
router.post("/multiple", protect, requireAdmin, upload.array("images", 10), uploadMultipleImages);
router.delete("/", protect, requireAdmin, deleteImage);

export default router;
