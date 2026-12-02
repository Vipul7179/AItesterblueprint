import type { Metadata } from "next";
import { PRIVATE_NOINDEX_METADATA } from "@/lib/seo/site";

export const metadata: Metadata = {
  ...PRIVATE_NOINDEX_METADATA,
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
