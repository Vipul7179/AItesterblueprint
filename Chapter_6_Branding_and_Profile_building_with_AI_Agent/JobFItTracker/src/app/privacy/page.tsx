import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, ArrowLeft } from "lucide-react";
import { getSiteUrlString } from "@/lib/seo/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Learn how JobFitTracker protects your career profile, job application records, and private resume files using PostgreSQL Row Level Security.",
  alternates: {
    canonical: "/privacy",
  },
  openGraph: {
    title: "Privacy Policy | JobFitTracker",
    description:
      "Learn how JobFitTracker protects your career profile, job application records, and private resume files using PostgreSQL Row Level Security.",
    url: "/privacy",
  },
};

export default function PrivacyPage() {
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
        name: "Privacy Policy",
        item: `${siteUrl}/privacy`,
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
            Privacy Policy
          </h1>
        </div>

        <div className="space-y-4 text-sm leading-relaxed text-[var(--ink-secondary)]">
          <p>
            JobFitTracker stores your career profile, job applications,
            interviews, follow-up notes, and resume metadata in a Supabase
            PostgreSQL database protected by Row Level Security (RLS).
          </p>
          <h2 className="text-base font-semibold text-[var(--ink-primary)]">
            1. Data Ownership & Isolation
          </h2>
          <p>
            All user-owned records are associated with your authenticated user
            ID. Database policies enforce that only your authenticated session
            can read, create, update, or delete your records.
          </p>
          <h2 className="text-base font-semibold text-[var(--ink-primary)]">
            2. Resume File Storage
          </h2>
          <p>
            Uploaded PDF and DOCX resumes are stored in a private storage bucket
            under your user ID path and are never made publicly accessible.
          </p>
          <h2 className="text-base font-semibold text-[var(--ink-primary)]">
            3. Data Export & Deletion
          </h2>
          <p>
            You can export your job search records at any time from Settings or
            clear your data directly from your account.
          </p>
        </div>
      </div>
    </div>
  );
}
