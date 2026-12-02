import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { LandingPage } from "@/components/landing/LandingPage";
import type { AuthModalMode } from "@/components/auth/AuthModal";
import { getSiteUrlString } from "@/lib/seo/site";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ auth?: string }>;
}): Promise<Metadata> {
  const params = await searchParams;
  const isAuthModalRoute =
    params.auth === "signin" || params.auth === "signup";

  return {
    title: "JobFitTracker – Smart Job Application & Career Tracker",
    description:
      "Track job applications, organize interviews, manage recruiter follow-ups, and monitor your career progress with JobFitTracker — your personal job search workspace.",
    alternates: {
      canonical: "/",
    },
    robots: isAuthModalRoute
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ auth?: string }>;
}) {
  const params = await searchParams;

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("onboarding_completed")
        .eq("id", user.id)
        .maybeSingle();

      if (profile && profile.onboarding_completed === false) {
        redirect("/onboarding");
      }
      redirect("/dashboard");
    }
  }

  const initialAuthMode: AuthModalMode | null =
    params.auth === "signin" || params.auth === "signup"
      ? params.auth
      : null;

  const siteUrl = getSiteUrlString();
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "JobFitTracker",
      url: siteUrl,
      logo: `${siteUrl}/icons/icon-512.png`,
      sameAs: [
        "https://www.linkedin.com/in/vipul-singh-46792a1a4/",
        "https://github.com/Vipulprof",
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "JobFitTracker",
      url: siteUrl,
      description:
        "Track job applications, organize interviews, manage recruiter follow-ups, and monitor your career progress with JobFitTracker.",
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "JobFitTracker",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      url: siteUrl,
      description:
        "Personal job application tracker, Kanban job board, recruiter follow-up organizer, interview calendar, resume library, and career analytics workspace.",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      featureList: [
        "Six-stage Visual Kanban Job Board",
        "Searchable Job Applications Manager",
        "Smart Job Fit Analyzer",
        "Recruiter Follow-up Reminders",
        "Interview Calendar & Selected-Day Agenda",
        "Private PDF & DOCX Resume Library",
        "Career Funnel Analytics",
        "Guest Mode & Supabase Cloud Sync",
      ],
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <LandingPage initialAuthMode={initialAuthMode} />
    </>
  );
}
