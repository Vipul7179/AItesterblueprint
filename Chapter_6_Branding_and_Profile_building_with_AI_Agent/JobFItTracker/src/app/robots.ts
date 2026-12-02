import type { MetadataRoute } from "next";
import { getSiteUrlString } from "@/lib/seo/site";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrlString();

  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/privacy",
          "/terms",
          "/opengraph-image",
          "/favicon.svg",
          "/icon",
          "/icons/",
          "/apple-icon",
        ],
        disallow: [
          "/dashboard",
          "/job-board",
          "/applications",
          "/follow-ups",
          "/resumes",
          "/calendar",
          "/analytics",
          "/fit-analyzer",
          "/settings",
          "/onboarding",
          "/auth/",
        ],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
