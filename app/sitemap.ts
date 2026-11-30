import type { MetadataRoute } from "next";
import { SITE_URL_WITH_SLASH } from "@/lib/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL_WITH_SLASH,
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
