import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, ArrowLeft } from "lucide-react";
import { getSiteUrlString } from "@/lib/seo/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Review the JobFitTracker Terms of Service covering account responsibility, data ownership, and responsible personal job search tracking.",
  alternates: {
    canonical: "/terms",
  },
  openGraph: {
    title: "Terms of Service | JobFitTracker",
    description:
      "Review the JobFitTracker Terms of Service covering account responsibility, data ownership, and responsible personal job search tracking.",
    url: "/terms",
  },
};

export default function TermsPage() {
  const siteUrl = getSiteUrlString();
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: `${siteUrl}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Terms of Service",
        item: `${siteUrl}/terms`,
      },
    ],
  };

  return (
    <div className="min-h-screen notebook-bg px-4 py-12 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <div className="mx-auto max-w-3xl rounded-3xl p-6 sm:p-10 paper-sheet space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-sage)] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to JobFitTracker</span>
        </Link>

        <div className="flex items-center gap-2.5">
          <BookOpen className="h-5 w-5 text-[var(--accent-sage)]" />
          <h1 className="text-2xl font-bold text-[var(--ink-primary)]">
            Terms of Service
          </h1>
        </div>

        <div className="space-y-4 text-sm leading-relaxed text-[var(--ink-secondary)]">
          <p>
            By creating an account on JobFitTracker, you agree to use the
            platform responsibly for personal job search organization and career
            tracking.
          </p>
          <h2 className="text-base font-semibold text-[var(--ink-primary)]">
            1. Account Responsibility
          </h2>
          <p>
            You are responsible for maintaining the confidentiality of your
            account credentials and for all activity performed under your
            account.
          </p>
          <h2 className="text-base font-semibold text-[var(--ink-primary)]">
            2. User Content
          </h2>
          <p>
            You retain full ownership of the job notes, application records, and
            resume files you upload to JobFitTracker.
          </p>
        </div>
      </div>
    </div>
  );
}
