import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Mahera Fashion",
    short_name: "Mahera",
    description: "Stay Stylish, Stay Confident — authentic sarees, three pieces, kurtis, abayas, and bridal wear.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#fbf5f2",
    theme_color: "#6e1a3c",
    categories: ["shopping", "fashion", "lifestyle"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
