import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import { Toaster } from "sonner";
import { DevToolsDeterrence } from "@/components/security/DevToolsDeterrence";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-heading",
  display: "swap",
});

function resolveSiteUrl(): URL {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    return new URL(configured);
  }
  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    return new URL(`https://${vercelUrl}`);
  }
  return new URL("http://localhost:3000");
}

const siteUrl = resolveSiteUrl();

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: "JobFitTracker — Your Career Journal",
    template: "%s | JobFitTracker",
  },
  description:
    "Track job applications, manage recruiter follow-ups, organize interviews, and monitor your career progress in a calm, paper-inspired workspace.",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icon", type: "image/png" },
    ],
    shortcut: "/favicon.svg",
    apple: "/icon",
  },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "JobFitTracker — Your Career Journal",
    description:
      "Track applications, manage recruiter follow-ups, and organize your career journey in one calm workspace.",
    url: "/",
    siteName: "JobFitTracker",
    type: "website",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "JobFitTracker — Your Career Journal",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "JobFitTracker — Your Career Journal",
    description:
      "Track applications, manage recruiter follow-ups, and organize your career journey in one calm workspace.",
    images: ["/opengraph-image"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${manrope.variable}`}
    >
      <body className="min-h-screen notebook-bg font-sans antialiased selection:bg-[#4f6d58]/20">
        <DevToolsDeterrence />
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: "var(--paper-surface)",
              color: "var(--ink-primary)",
              border: "1px solid var(--paper-border)",
              boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
            },
          }}
        />
      </body>
    </html>
  );
}
