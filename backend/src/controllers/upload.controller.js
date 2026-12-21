import { uploadToCloudinary, deleteFromCloudinary } from "../services/cloudinary.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";

// POST /api/v1/upload/single
export const uploadSingleImage = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, "No image file provided");
  const folder = req.body.folder || req.query.folder || "products";
  const preset = req.body.preset || req.query.preset || "product";

  const uploaded = await uploadToCloudinary(req.file.buffer, folder, preset);
  res.status(201).json({ success: true, data: uploaded });
});

// POST /api/v1/upload/multiple
export const uploadMultipleImages = asyncHandler(async (req, res) => {
  if (!req.files?.length) throw new ApiError(400, "No image files provided");
  const folder = req.body.folder || req.query.folder || "products";
  const preset = req.body.preset || req.query.preset || "product";

  const uploaded = await Promise.all(
    req.files.map((file) => uploadToCloudinary(file.buffer, folder, preset))
  );
  res.status(201).json({ success: true, data: uploaded });
});

// DELETE /api/v1/upload
export const deleteImage = asyncHandler(async (req, res) => {
  const { publicId } = req.body;
  if (!publicId) throw new ApiError(400, "publicId is required");
  await deleteFromCloudinary(publicId);
  res.json({ success: true, message: "Image deleted" });
});
