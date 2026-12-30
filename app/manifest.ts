import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Isaac's IELTS App",
    short_name: "Isaac IELTS",
    description: "IELTS practice for Isaac's students",
    start_url: "/",
    display: "standalone",
    background_color: "#EFFAFA",
    theme_color: "#0E7C86",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}