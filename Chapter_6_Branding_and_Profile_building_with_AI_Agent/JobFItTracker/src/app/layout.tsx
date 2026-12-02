import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import { Toaster } from "sonner";
import { DevToolsDeterrence } from "@/components/security/DevToolsDeterrence";
import { PwaInstallProvider } from "@/components/pwa/PwaInstallContext";
import { resolveSiteUrl } from "@/lib/seo/site";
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

const siteUrl = resolveSiteUrl();

export const viewport: Viewport = {
  themeColor: "#4f6d58",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: "JobFitTracker – Smart Job Application & Career Tracker",
    template: "%s | JobFitTracker",
  },
  description:
    "Track job applications, organize interviews, manage recruiter follow-ups, and monitor your career progress with JobFitTracker — your personal job search workspace.",
  keywords: [
    "job application tracker",
    "job search tracker",
    "job application organizer",
    "job interview tracker",
    "job application kanban board",
    "recruiter follow-up reminders",
    "resume library",
    "career analytics",
  ],
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "JobFitTracker",
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icon", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: "/favicon.svg",
    apple: "/apple-icon",
  },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "JobFitTracker – Smart Job Application & Career Tracker",
    description:
      "Track job applications, organize interviews, manage recruiter follow-ups, and monitor your career progress with JobFitTracker — your personal job search workspace.",
    url: "/",
    siteName: "JobFitTracker",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "JobFitTracker – Smart Job Application & Career Tracker",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "JobFitTracker – Smart Job Application & Career Tracker",
    description:
      "Track job applications, organize interviews, manage recruiter follow-ups, and monitor your career progress with JobFitTracker — your personal job search workspace.",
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
        <script
          dangerouslySetInnerHTML={{
            __html:
              'window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.__pwaDeferredPrompt=e;});',
          }}
        />
        <DevToolsDeterrence />
        <PwaInstallProvider>{children}</PwaInstallProvider>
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
