import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "LIKYA: Reality Engine | Antalya Edition",
    short_name: "LIKYA",
    description: "Antalya'yı yaşayan bir gizem evrenine dönüştüren keşif ve hikâye oyunu.",
    lang: "tr",
    dir: "ltr",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#040b17",
    theme_color: "#081425",
    categories: ["games", "travel", "education"],
    icons: [
      { src: "/icons/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/512?maskable=1", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Harita", url: "/map" },
      { name: "Görevler", url: "/missions" },
      { name: "Günlük", url: "/journal" },
    ],
  };
}
