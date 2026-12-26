"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { Image as ImgType } from "@/types";
import { CloseIcon } from "@/components/ui/Icons";

interface Props {
  images: ImgType[];
  name: string;
  discountPercent?: number;
}

export default function ProductGallery({ images, name, discountPercent = 0 }: Props) {
  const [active, setActive] = useState(0);
  const [hoverZoom, setHoverZoom] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });

  // Lightbox state
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomScale, setZoomScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const draggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  const touchStartX = useRef<number | null>(null);

  const count = images.length;
  const currentImg = images[active]?.url || images[0]?.url;

  const goTo = useCallback(
    (nextIdx: number) => {
      if (count <= 1) return;
      setActive((nextIdx + count) % count);
      setZoomScale(1);
      setPan({ x: 0, y: 0 });
    },
    [count]
  );

  // Keyboard navigation in lightbox
  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight") goTo(active + 1);
      if (e.key === "ArrowLeft") goTo(active - 1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [lightboxOpen, active, goTo]);

  const isFinePointer = () =>
    typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!hoverZoom) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setOrigin({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
  };

  const openLightbox = () => {
    if (!currentImg) return;
    setZoomScale(1);
    setPan({ x: 0, y: 0 });
    setLightboxOpen(true);
  };

  const toggleZoom = () => {
    setZoomScale((z) => {
      const next = z === 1 ? 2 : z === 2 ? 3 : 1;
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || count <= 1) return;
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(diff) > 45) {
      goTo(diff < 0 ? active + 1 : active - 1);
    }
  };

  return (
    <>
      <div className="space-y-3">
        {/* Main Image Frame with Desktop Hover Zoom + Mobile Swipe + Fullscreen Trigger */}
        <div className="glass-card relative aspect-[3/4] overflow-hidden rounded-3xl p-2">
          <div
            onMouseEnter={() => {
              if (isFinePointer()) setHoverZoom(true);
            }}
            onMouseLeave={() => setHoverZoom(false)}
            onMouseMove={handleMouseMove}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onClick={openLightbox}
            className="group relative h-full w-full cursor-zoom-in overflow-hidden rounded-2xl bg-brand-100/70 select-none"
          >
            {currentImg ? (
              <Image
                src={currentImg}
                alt={`${name} - photo ${active + 1}`}
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                priority
                style={
                  hoverZoom
                    ? { transformOrigin: `${origin.x}% ${origin.y}%`, transform: "scale(2.15)" }
                    : undefined
                }
                className="object-cover transition-transform duration-150 ease-out"
              />
            ) : (
              <div className="grid h-full place-items-center text-sm text-foreground/40">No Image</div>
            )}

            {/* Discount Badge */}
            {discountPercent > 0 && (
              <span className="pointer-events-none absolute left-3.5 top-3.5 rounded-full bg-brand-700/90 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">
                -{discountPercent}% OFF
              </span>
            )}

            {/* Zoom hint button */}
            {currentImg && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  openLightbox();
                }}
                aria-label="Zoom image"
                className="glass-pill absolute right-3 top-3 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold text-brand-700 shadow-sm transition hover:bg-white"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5M11 8v6M8 11h6" strokeLinecap="round" />
                </svg>
                <span>Zoom</span>
              </button>
            )}

            {/* Image Counter Pill */}
            {count > 1 && (
              <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                {active + 1} / {count}
              </span>
            )}

            {/* Prev / Next Arrows for Multiple Images */}
            {count > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={(e) => {
                    e.stopPropagation();
                    goTo(active - 1);
                  }}
                  className="glass-pill absolute left-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-brand-700 shadow-md transition hover:bg-white active:scale-95"
                >
                  ‹
                </button>
                <button
                  type="button"
                  aria-label="Next image"
                  onClick={(e) => {
                    e.stopPropagation();
                    goTo(active + 1);
                  }}
                  className="glass-pill absolute right-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-brand-700 shadow-md transition hover:bg-white active:scale-95"
                >
                  ›
                </button>
              </>
            )}
          </div>
        </div>

        {/* Thumbnail Strip */}
        {count > 1 && (
          <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
            {images.map((img, i) => (
              <button
                key={`${img.url}-${i}`}
                type="button"
                onClick={() => setActive(i)}
                className={`relative h-20 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                  i === active
                    ? "border-brand-700 shadow-md scale-[1.02]"
                    : "border-white/70 opacity-65 hover:opacity-100"
                }`}
              >
                <Image src={img.url} alt={`${name} ${i + 1}`} fill sizes="64px" className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen Interactive Zoom Lightbox */}
      {lightboxOpen && currentImg && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-brand-900/92 backdrop-blur-xl"
          onClick={() => setLightboxOpen(false)}
        >
          {/* Top Controls */}
          <div
            className="flex items-center justify-between px-4 py-3 text-white sm:px-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 text-xs">
              <span className="rounded-full bg-white/15 px-3 py-1 font-semibold">
                {active + 1} / {count}
              </span>
              <span className="hidden text-white/75 sm:inline">{name}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setZoomScale((z) => {
                    const next = Math.max(1, +(z - 0.5).toFixed(1));
                    if (next === 1) setPan({ x: 0, y: 0 });
                    return next;
                  });
                }}
                className="grid h-9 w-9 place-items-center rounded-full bg-white/15 text-base font-bold hover:bg-white/25"
                aria-label="Zoom out"
              >
                −
              </button>
              <span className="min-w-10 text-center text-xs font-semibold">{Math.round(zoomScale * 100)}%</span>
              <button
                type="button"
                onClick={() => setZoomScale((z) => Math.min(3.5, +(z + 0.5).toFixed(1)))}
                className="grid h-9 w-9 place-items-center rounded-full bg-white/15 text-base font-bold hover:bg-white/25"
                aria-label="Zoom in"
              >
                +
              </button>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                className="ml-2 grid h-9 w-9 place-items-center rounded-full bg-white/20 text-white hover:bg-white/30"
                aria-label="Close zoom view"
              >
                <CloseIcon width={16} height={16} />
              </button>
            </div>
          </div>

          {/* Zoomable & Pannable Stage */}
          <div
            className={`relative flex-1 overflow-hidden flex items-center justify-center ${
              zoomScale > 1 ? "touch-none cursor-grab active:cursor-grabbing" : "cursor-zoom-in"
            }`}
            onClick={(e) => {
              e.stopPropagation();
              if (!draggingRef.current) toggleZoom();
            }}
            onPointerDown={(e) => {
              if (zoomScale <= 1) return;
              draggingRef.current = false;
              dragStartRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (zoomScale <= 1 || e.buttons !== 1) return;
              const dx = e.clientX - dragStartRef.current.x;
              const dy = e.clientY - dragStartRef.current.y;
              if (Math.abs(dx) > 4 || Math.abs(dy) > 4) draggingRef.current = true;
              setPan({ x: dragStartRef.current.panX + dx, y: dragStartRef.current.panY + dy });
            }}
            onPointerUp={() => {
              setTimeout(() => {
                draggingRef.current = false;
              }, 0);
            }}
          >
            <div
              className="relative h-[70dvh] w-[92vw] max-w-2xl transition-transform duration-150 ease-out"
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoomScale})`,
              }}
            >
              <Image
                src={currentImg}
                alt={name}
                fill
                sizes="95vw"
                className="object-contain pointer-events-none select-none"
                priority
              />
            </div>

            {count > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous"
                  onClick={(e) => {
                    e.stopPropagation();
                    goTo(active - 1);
                  }}
                  className="absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-2xl text-white backdrop-blur-md hover:bg-white/30 sm:left-6"
                >
                  ‹
                </button>
                <button
                  type="button"
                  aria-label="Next"
                  onClick={(e) => {
                    e.stopPropagation();
                    goTo(active + 1);
                  }}
                  className="absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-2xl text-white backdrop-blur-md hover:bg-white/30 sm:right-6"
                >
                  ›
                </button>
              </>
            )}
          </div>

          {/* Bottom Thumbnails in Lightbox */}
          <div
            className="flex flex-col items-center gap-2 px-4 pb-5 pt-2"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-[11px] text-white/60">
              {zoomScale > 1 ? "Drag to pan · Tap to zoom further" : "Tap image to zoom in"}
            </p>
            {count > 1 && (
              <div className="flex max-w-full gap-2 overflow-x-auto no-scrollbar">
                {images.map((img, i) => (
                  <button
                    key={`lb-${img.url}-${i}`}
                    type="button"
                    onClick={() => goTo(i)}
                    className={`relative h-14 w-11 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                      i === active ? "border-gold-300 scale-105" : "border-transparent opacity-55 hover:opacity-100"
                    }`}
                  >
                    <Image src={img.url} alt={`Thumb ${i + 1}`} fill sizes="48px" className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
