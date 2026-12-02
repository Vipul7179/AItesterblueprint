"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, Home, Search } from "lucide-react";
import { RabbitMascot } from "@/components/assistant/RabbitMascot";
import { BrandLogo } from "@/components/ui/BrandLogo";

interface NotFoundViewProps {
  isAuthenticatedInitial: boolean;
  isGuestInitial: boolean;
}

export function NotFoundView({
  isAuthenticatedInitial,
  isGuestInitial,
}: NotFoundViewProps) {
  const prefersReduced = useReducedMotion();
  const [hasGuestLocal, setHasGuestLocal] = useState(isGuestInitial);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const localGuest =
        window.localStorage.getItem("jobfittracker_guest_mode") === "1" ||
        document.cookie.includes("jobfit_guest=1");
      if (localGuest !== hasGuestLocal) {
        setHasGuestLocal(localGuest);
      }
    }
  }, [hasGuestLocal]);

  const dashboardHref =
    isAuthenticatedInitial || hasGuestLocal ? "/dashboard" : "/?auth=signin";

  return (
    <div className="min-h-screen notebook-bg text-[var(--ink-primary)] flex flex-col">
      <header className="border-b border-[var(--paper-border)] bg-[var(--paper-surface)]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-[94%] max-w-6xl items-center justify-between sm:w-[92%]">
          <Link href="/" className="flex items-center">
            <BrandLogo size={34} subtitle="your career journal" />
          </Link>
          <Link
            href={dashboardHref}
            className="rounded-xl border border-[var(--paper-border-strong)] bg-[var(--paper-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--ink-primary)] transition hover:bg-[var(--paper-surface-muted)]"
          >
            Dashboard
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="w-full max-w-xl rounded-2xl p-7 sm:p-10 text-center paper-sheet"
        >
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--paper-border)] bg-[var(--paper-bg)] px-3 py-1 text-xs font-medium text-[var(--accent-brown)]">
            <Search className="h-3.5 w-3.5 text-[var(--accent-sage)]" />
            <span>Route Not Found</span>
          </div>

          <div className="mt-4 font-heading text-6xl font-bold tracking-tight text-[var(--accent-sage)] sm:text-7xl">
            404
          </div>

          <div className="mt-2 flex items-center justify-center">
            <div className="relative inline-flex items-center justify-center">
              <RabbitMascot expression="thinking" size={136} />
              <span
                aria-hidden="true"
                className="absolute -right-1 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-[var(--paper-border-strong)] bg-[var(--paper-surface)] text-[var(--accent-brown)] shadow-sm"
              >
                <Search className="h-4 w-4" />
              </span>
            </div>
          </div>

          <h1 className="mt-3 font-heading text-2xl font-semibold text-[var(--ink-primary)] sm:text-3xl">
            Oops! This page went off the career path.
          </h1>

          <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[var(--ink-secondary)]">
            The page you&apos;re looking for doesn&apos;t exist or may have been
            moved.
          </p>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href={dashboardHref}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent-sage)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-105 active:scale-[0.98]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Dashboard</span>
            </Link>

            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--paper-border-strong)] bg-[var(--paper-bg)] px-5 py-2.5 text-sm font-semibold text-[var(--ink-primary)] transition hover:bg-[var(--paper-surface-muted)] active:scale-[0.98]"
            >
              <Home className="h-4 w-4 text-[var(--accent-brown)]" />
              <span>Go to Homepage</span>
            </Link>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
