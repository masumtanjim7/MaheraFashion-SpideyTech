"use client";

import { useEffect } from "react";
import Script from "next/script";
import { usePathname, useSearchParams } from "next/navigation";
import { env } from "@/lib/env";
import { ensureMetaPixelInit, trackPageView } from "@/lib/metaPixel";

// Module-level guard prevents React Strict Mode double-firing PageView on the same URL
let lastTrackedRoute = "";

export default function MetaPixel() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const pixelId = env.metaPixelId;

  useEffect(() => {
    if (!pixelId) return;
    // Do not pollute ad analytics with internal Admin Panel visits
    if (pathname?.startsWith("/admin")) return;

    const search = searchParams?.toString();
    const routeKey = `${pathname || "/"}${search ? `?${search}` : ""}`;
    if (lastTrackedRoute === routeKey) return;

    lastTrackedRoute = routeKey;
    ensureMetaPixelInit();
    trackPageView();
  }, [pixelId, pathname, searchParams]);

  if (!pixelId) return null;

  return (
    <>
      <Script
        id="meta-pixel-script"
        src="https://connect.facebook.net/en_US/fbevents.js"
        strategy="afterInteractive"
        onLoad={() => {
          ensureMetaPixelInit();
        }}
      />
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          height="1"
          width="1"
          style={{ display: "none" }}
          alt=""
          src={`https://www.facebook.com/tr?id=${encodeURIComponent(pixelId)}&ev=PageView&noscript=1`}
        />
      </noscript>
    </>
  );
}
