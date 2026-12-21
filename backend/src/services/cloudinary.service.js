import cloudinary from "../config/cloudinary.js";
import { env } from "../config/env.js";
import { optimizeImage } from "./imageOptimizer.service.js";

/**
 * Multer memory buffer -> Sharp optimize (WebP + resize) -> Cloudinary upload
 * @param {Buffer} buffer
 * @param {string} subFolder e.g. "products", "categories", "banners"
 * @param {"product"|"category"|"banner"|"avatar"} preset
 */
export const uploadToCloudinary = async (buffer, subFolder = "products", preset = "product") => {
  const optimized = await optimizeImage(buffer, preset);

  const result = await new Promise((resolve, reject) => {
    const folder = subFolder ? `${env.cloudinary.folder}/${subFolder}` : env.cloudinary.folder;
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        format: "webp",
        quality: "auto:good",
      },
      (error, res) => {
        if (error) return reject(error);
        resolve(res);
      }
    );
    stream.end(optimized.buffer);
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
    width: result.width ?? optimized.width,
    height: result.height ?? optimized.height,
    originalSize: optimized.originalSize,
    optimizedSize: optimized.optimizedSize,
    savedPercent: optimized.savedPercent,
  };
};

export const deleteFromCloudinary = async (publicId) => {
  if (!publicId) return null;
  try {
    return await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    console.warn("Cloudinary delete warning:", err.message);
    return null;
  }
};
