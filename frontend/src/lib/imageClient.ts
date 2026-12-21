export const formatBytes = (bytes?: number) => {
  if (!bytes || bytes <= 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

/**
 * Browser-side pre-optimizer: boro image (e.g. 5MB-20MB phone/DSLR photo)
 * upload korar age max 1800px WebP te shrink kore jate upload super fast hoy.
 * Tarpor backend sharp abar exact preset size e optimize kore Cloudinary te pathay.
 */
export async function preOptimizeFile(file: File, maxDimension = 1800): Promise<{ file: File; originalSize: number }> {
  const originalSize = file.size;

  // Chhoto image (< 300KB) hole direct backend sharp e pathai
  if (file.size < 300 * 1024 || typeof window === "undefined") {
    return { file, originalSize };
  }

  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
    const width = Math.round(bitmap.width * scale);
    const height = Math.round(bitmap.height * scale);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      bitmap.close();
      return { file, originalSize };
    }

    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), "image/webp", 0.85)
    );

    if (!blob || blob.size >= file.size) return { file, originalSize };

    const optimizedFile = new File([blob], file.name.replace(/\.[^.]+$/, ".webp"), {
      type: "image/webp",
    });
    return { file: optimizedFile, originalSize };
  } catch {
    return { file, originalSize };
  }
}
