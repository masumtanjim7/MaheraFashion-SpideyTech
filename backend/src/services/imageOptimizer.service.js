import sharp from "sharp";

const PRESETS = {
  product: { width: 1200, height: 1600, quality: 82 },
  category: { width: 800, height: 800, quality: 82 },
  banner: { width: 1600, height: 1200, quality: 82 },
  avatar: { width: 500, height: 500, quality: 80 },
};

/**
 * Boro image resize + EXIF auto-rotate + WebP compression kore
 * @param {Buffer} inputBuffer
 * @param {"product"|"category"|"banner"|"avatar"} preset
 */
export const optimizeImage = async (inputBuffer, preset = "product") => {
  const { width, height, quality } = PRESETS[preset] ?? PRESETS.product;
  const originalSize = inputBuffer.length;

  const { data, info } = await sharp(inputBuffer)
    .rotate() // mobile EXIF orientation thik rakhe
    .resize(width, height, {
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality, effort: 4 })
    .toBuffer({ resolveWithObject: true });

  const optimizedSize = data.length;
  const savedPercent =
    originalSize > 0 ? Math.max(0, Math.round(((originalSize - optimizedSize) / originalSize) * 100)) : 0;

  return {
    buffer: data,
    originalSize,
    optimizedSize,
    savedPercent,
    width: info.width,
    height: info.height,
    format: info.format,
  };
};
