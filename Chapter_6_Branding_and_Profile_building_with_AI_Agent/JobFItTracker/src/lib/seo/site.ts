import type { Metadata } from "next";

export function resolveSiteUrl(): URL {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    return new URL(configured.replace(/\/+$/, ""));
  }
  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    return new URL(`https://${vercelUrl.replace(/\/+$/, "")}`);
  }
  return new URL("http://localhost:3000");
}

export function getSiteUrlString(): string {
  return resolveSiteUrl().toString().replace(/\/+$/, "");
}

export const PRIVATE_NOINDEX_METADATA: Metadata = {
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};
