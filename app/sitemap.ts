import type { MetadataRoute } from "next";
import { articles } from "@/lib/articles";
import { SITE_URL } from "@/lib/site";

// Static routes whose main content changed after the default lastmod below.
const UPDATED: Record<string, string> = {
  "": "2026-12-13",
  "/docs": "2026-12-13",
  "/docs/scoring": "2026-12-13",
  "/docs/fixes": "2026-12-13",
  "/docs/api": "2026-12-13",
  "/docs/faq": "2026-12-13",
  "/articles": "2026-11-15",
  "/docs/mention-watch": "2026-12-13",
};

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/docs",
    "/docs/scoring",
    "/docs/fixes",
    "/docs/mention-watch",
    "/docs/api",
    "/docs/faq",
    "/articles",
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: new Date(UPDATED[path] ?? "2026-07-18"),
  }));

  const articleRoutes = articles.map((a) => ({
    url: `${SITE_URL}/articles/${a.slug}`,
    lastModified: new Date(a.updated ?? a.date),
  }));

  return [...staticRoutes, ...articleRoutes];
}
