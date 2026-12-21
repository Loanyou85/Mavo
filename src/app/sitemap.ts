import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/env";
import { guides } from "@/content/guides";
import { site } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/audit`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${siteUrl}/tarifs`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/guides`, changeFrequency: "weekly", priority: 0.7 },
    ...guides.map((g) => ({
      url: `${siteUrl}/guides/${g.slug}`,
      lastModified: g.date,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    { url: `${siteUrl}/legal/mentions-legales`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${siteUrl}/legal/cgv`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${siteUrl}/legal/confidentialite`, changeFrequency: "yearly", priority: 0.2 },
  ];
  if (site.exemples.length) pages.push({ url: `${siteUrl}/exemples`, changeFrequency: "monthly", priority: 0.6 });
  return pages;
}
