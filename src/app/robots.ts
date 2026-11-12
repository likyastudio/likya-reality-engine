import type { MetadataRoute } from "next";

const APP_URL = (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/play", "/journal", "/profile", "/settings", "/qr", "/login", "/register"] }],
    sitemap: `${APP_URL}/sitemap.xml`,
  };
}
