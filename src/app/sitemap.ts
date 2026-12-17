import type { MetadataRoute } from "next";
import { PRESETS } from "@/lib/presets";
import { SITE } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages = ["", "/passport-photo/", "/about/", "/privacy/", "/terms/"].map((p) => ({ url: `${SITE.url}${p || "/"}`, lastModified: now }));
  const presets = PRESETS.map((p) => ({ url: `${SITE.url}/photo/${p.slug}/`, lastModified: now }));
  return [...pages, ...presets];
}
