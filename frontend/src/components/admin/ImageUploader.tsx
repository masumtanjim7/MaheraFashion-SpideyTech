"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import type { Image as ImgType } from "@/types";
import { uploadSingleImage, deleteUploadedImage, type ImagePreset } from "@/services/admin.service";
import { formatBytes, preOptimizeFile } from "@/lib/imageClient";
import { BoltIcon, CloseIcon } from "@/components/ui/Icons";

interface UploadStat {
  name: string;
  originalSize: number;
  optimizedSize: number;
  savedPercent: number;
}

interface Props {
  value: ImgType[];
  onChange: (images: ImgType[]) => void;
  multiple?: boolean;
  maxFiles?: number;
  folder?: string;
  preset?: ImagePreset;
  label?: string;
  hint?: string;
}

export default function ImageUploader({
  value,
  onChange,
  multiple = false,
  maxFiles = 10,
  folder = "products",
  preset = "product",
  label = "Upload Image",
  hint = "Auto-optimized to WebP before uploading to Cloudinary (up to 20MB)",
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [progressText, setProgressText] = useState("");
  const [error, setError] = useState("");
  const [stats, setStats] = useState<UploadStat[]>([]);
  const [dragging, setDragging] = useState(false);

  const canAddMore = !multiple || value.length < maxFiles;

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList?.length) return;
    setError("");

    const remaining = multiple ? maxFiles - value.length : 1;
    if (remaining <= 0) {
      setError(`Maximum ${maxFiles} images allowed.`);
      return;
    }

    const files = Array.from(fileList)
      .filter((f) => f.type.startsWith("image/"))
      .slice(0, remaining);

    if (!files.length) {
      setError("Please select valid image files.");
      return;
    }

    setUploading(true);
    const uploaded: ImgType[] = [];
    const newStats: UploadStat[] = [];

    try {
      for (let idx = 0; idx < files.length; idx++) {
        const rawFile = files[idx];
        setProgressText(`Optimizing & uploading ${idx + 1} of ${files.length}...`);

        // 1. Browser-side pre-optimization
        const { file: preFile, originalSize } = await preOptimizeFile(rawFile);
        // 2. Backend Sharp optimization + Cloudinary upload
        const res = await uploadSingleImage(preFile, folder, preset);
        const item = res.data;
        uploaded.push({ url: item.url, publicId: item.publicId });

        const finalSize = item.optimizedSize ?? preFile.size;
        const saved =
          originalSize > 0
            ? Math.max(0, Math.round(((originalSize - finalSize) / originalSize) * 100))
            : item.savedPercent ?? 0;

        newStats.push({
          name: rawFile.name,
          originalSize,
          optimizedSize: finalSize,
          savedPercent: saved,
        });
      }

      if (multiple) {
        onChange([...value, ...uploaded]);
      } else {
        onChange(uploaded.slice(0, 1));
      }
      setStats(newStats);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setUploading(false);
      setProgressText("");
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleRemove = async (idx: number) => {
    const target = value[idx];
    onChange(value.filter((_, i) => i !== idx));
    if (target?.publicId) {
      deleteUploadedImage(target.publicId).catch(() => {});
    }
  };

  const makePrimary = (idx: number) => {
    if (idx === 0) return;
    onChange([value[idx], ...value.filter((_, i) => i !== idx)]);
  };

  const moveImage = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= value.length) return;
    const next = [...value];
    [next[idx], next[target]] = [next[target], next[idx]];
    onChange(next);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        {label && <label className="block text-sm font-medium text-foreground">{label}</label>}
        {multiple && (
          <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
            {value.length} / {maxFiles} photos
          </span>
        )}
      </div>

      {/* Dropzone */}
      {canAddMore && (
        <div
          onClick={() => !uploading && inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            handleFiles(e.dataTransfer.files);
          }}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-5 text-center transition ${
            dragging
              ? "border-brand-600 bg-brand-50"
              : "border-brand-200 bg-white hover:border-brand-500 hover:bg-brand-50/40"
          } ${uploading ? "pointer-events-none opacity-60" : ""}`}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple={multiple}
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
          <div className="grid h-10 w-10 place-items-center rounded-full bg-brand-100 text-brand-700">
            {uploading ? (
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand-700 border-t-transparent" />
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M12 16V4m0 0-4 4m4-4 4 4" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>
          <p className="mt-2 text-sm font-medium text-brand-700">
            {uploading
              ? progressText || "Optimizing & uploading..."
              : multiple
              ? "Click or drag multiple images here"
              : "Click or drag image here"}
          </p>
          <p className="mt-0.5 text-xs text-foreground/60">{hint}</p>
        </div>
      )}

      {/* Optimization savings feedback */}
      {stats.length > 0 && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
          <p className="flex items-center gap-1.5 font-semibold">
            <BoltIcon width={14} height={14} />
            Image Optimizer Active (WebP):
          </p>
          <ul className="mt-1 space-y-0.5">
            {stats.map((s, i) => (
              <li key={i}>
                {s.name}: <span className="line-through opacity-70">{formatBytes(s.originalSize)}</span> →{" "}
                <span className="font-semibold">{formatBytes(s.optimizedSize)}</span>{" "}
                <span className="rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  -{s.savedPercent}%
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {error && <p className="text-xs font-medium text-red-600">{error}</p>}

      {/* Previews Grid */}
      {value.length > 0 && (
        <div className={`grid gap-3 ${multiple ? "grid-cols-3 sm:grid-cols-4" : "grid-cols-1 max-w-[200px]"}`}>
          {value.map((img, i) => (
            <div
              key={`${img.url}-${i}`}
              className="group relative aspect-[3/4] overflow-hidden rounded-xl border border-brand-200 bg-brand-50"
            >
              <Image src={img.url} alt={`Upload ${i + 1}`} fill sizes="160px" className="object-cover" />

              {multiple && (
                <span
                  className={`absolute left-1.5 top-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold text-white ${
                    i === 0 ? "bg-brand-700" : "bg-black/60"
                  }`}
                >
                  {i === 0 ? "Primary" : `#${i + 1}`}
                </span>
              )}

              {/* Quick remove button always accessible on touch/mobile */}
              <button
                type="button"
                onClick={() => handleRemove(i)}
                aria-label="Remove image"
                className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-red-600/90 text-white hover:bg-red-700"
              >
                <CloseIcon width={12} height={12} />
              </button>

              {multiple && (
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-black/65 p-1 text-white">
                  <button
                    type="button"
                    disabled={i === 0}
                    onClick={() => moveImage(i, -1)}
                    className="rounded px-1.5 py-0.5 text-[10px] hover:bg-white/20 disabled:opacity-30"
                    title="Move left"
                  >
                    ←
                  </button>
                  {i > 0 ? (
                    <button
                      type="button"
                      onClick={() => makePrimary(i)}
                      className="rounded bg-white/90 px-1.5 py-0.5 text-[9px] font-semibold text-brand-900 hover:bg-white"
                    >
                      Primary
                    </button>
                  ) : (
                    <span className="text-[9px] opacity-80">Cover</span>
                  )}
                  <button
                    type="button"
                    disabled={i === value.length - 1}
                    onClick={() => moveImage(i, 1)}
                    className="rounded px-1.5 py-0.5 text-[10px] hover:bg-white/20 disabled:opacity-30"
                    title="Move right"
                  >
                    →
                  </button>
                </div>
              )}
            </div>
          ))}

          {/* "+ Add More" card for multiple mode */}
          {multiple && canAddMore && (
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="flex aspect-[3/4] flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-brand-200 bg-brand-50/40 text-brand-700 transition hover:border-brand-600 hover:bg-brand-50 disabled:opacity-50"
            >
              <span className="text-2xl leading-none">+</span>
              <span className="text-[11px] font-semibold">Add More</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
