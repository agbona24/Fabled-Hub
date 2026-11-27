import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Fabled Hub",
    short_name: "Fabled Hub",
    description: "Fashion, comfort and confidence. Order on WhatsApp.",
    start_url: "/",
    display: "standalone",
    background_color: "#fffafa",
    theme_color: "#ffffff",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
