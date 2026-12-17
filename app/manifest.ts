import type { MetadataRoute } from "next";
import { getSite } from "@/lib/store";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const { identity, seo } = await getSite();
  return {
    name: identity.name,
    short_name: identity.name,
    description: seo.description,
    start_url: "/",
    display: "standalone",
    background_color: "#f4f1e8",
    theme_color: seo.themeColor || "#14110f",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
