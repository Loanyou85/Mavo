import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/env";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${siteUrl}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/tarifs`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/installer`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/legal/mentions-legales`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${siteUrl}/legal/cgv`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${siteUrl}/legal/confidentialite`, changeFrequency: "yearly", priority: 0.2 },
  ];
}
