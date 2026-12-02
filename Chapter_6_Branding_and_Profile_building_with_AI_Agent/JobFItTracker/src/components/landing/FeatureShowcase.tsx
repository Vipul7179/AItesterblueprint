"use client";

import React from "react";
import {
  Briefcase,
  CheckCircle2,
  BellRing,
  CalendarDays,
  FileText,
  BarChart3,
  UserCheck,
  Calendar,
  AlertTriangle,
  Clock,
  MapPin,
} from "lucide-react";
import { StatusBadge } from "@/components/ui/Badge";
import { ScrollRevealCard } from "@/components/landing/ScrollRevealCard";

export function FeatureShowcase() {
  return (
    <>
      {/* 3. Complete Platform Showcase (Varied Editorial Layouts on Ruled Paper) */}
      <section
        id="features"
        className="mx-auto w-[94%] max-w-[1360px] py-16 sm:w-[92%] lg:py-24"
      >
        <div className="max-w-2xl">
          <div className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-brown)]">
            Complete Career Platform
          </div>
          <h2 className="mt-2 font-heading text-2xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-3xl lg:text-[36px] leading-[1.18]">
            Thoughtful tools for every stage of your search
          </h2>
          <p className="mt-3 text-base sm:text-[17px] leading-relaxed text-[var(--ink-secondary)]">
            Everything works together inside one calm journal — from comparing
            job descriptions to scheduling interviews and tracking follow-ups.
          </p>
        </div>

        <div className="mt-14 space-y-16 lg:space-y-24">
          {/* Split Showcase 1: Visual Left, Copy Right (My Applications & Recruiter Follow-ups) */}
          <div
            data-guide-section="applications"
            className="grid gap-8 sm:gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center"
          >
            <ScrollRevealCard className="min-w-0">
            <div className="rounded-2xl p-4 sm:p-6 paper-sheet paper-card-hover space-y-4">
              {/* Applications Table Snippet */}
              <div className="overflow-hidden rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)]">
                <div className="grid grid-cols-[1.3fr_auto_auto] gap-3 border-b border-[var(--paper-border)] bg-[var(--paper-surface-muted)]/60 px-3.5 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                  <span>Application</span>
                  <span>Stage</span>
                  <span>Priority</span>
                </div>
                <div className="divide-y divide-[var(--paper-border)] text-xs">
                  {[
                    { co: "Stripe", role: "Frontend Engineer", status: "Interview", pri: "High" },
                    { co: "Notion", role: "Full-Stack Engineer", status: "Applied", pri: "Medium" },
                    { co: "Figma", role: "Product Engineer", status: "Follow-up", pri: "High" },
                  ].map((row) => (
                    <div
                      key={row.co}
                      className="grid grid-cols-[1.3fr_auto_auto] items-center gap-3 bg-[var(--paper-surface)] px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-[var(--ink-primary)]">
                          {row.co}
                        </div>
                        <div className="truncate text-[11px] text-[var(--ink-muted)]">
                          {row.role}
                        </div>
                      </div>
                      <StatusBadge status={row.status} className="text-[10px] px-2 py-0.5" />
                      <span className="rounded-md bg-[var(--paper-surface-muted)] px-2 py-0.5 text-[10px] font-medium text-[var(--ink-secondary)]">
                        {row.pri}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Follow-up Reminder Strip */}
              <div className="grid gap-2.5 sm:grid-cols-2">
                <div className="flex items-center justify-between rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] px-3.5 py-2.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[var(--accent-terracotta)]" />
                    <span className="truncate text-xs font-semibold text-[var(--ink-primary)]">
                      Northstar Cloud
                    </span>
                  </div>
                  <span className="shrink-0 text-[11px] font-semibold text-[var(--accent-terracotta)]">
                    2d overdue
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] px-3.5 py-2.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <Clock className="h-3.5 w-3.5 shrink-0 text-[var(--accent-brown)]" />
                    <span className="truncate text-xs font-semibold text-[var(--ink-primary)]">
                      Figma • Recruiter ping
                    </span>
                  </div>
                  <span className="shrink-0 text-[11px] font-semibold text-[var(--accent-brown)]">
                    Due Today
                  </span>
                </div>
              </div>
            </div>
            </ScrollRevealCard>

            <div className="min-w-0 space-y-6">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent-blue)]">
                  <Briefcase className="h-4 w-4" />
                  <span>My Applications</span>
                </div>
                <h3 className="mt-2 font-heading text-xl sm:text-2xl font-semibold text-[var(--ink-primary)]">
                  Searchable records without spreadsheet clutter
                </h3>
                <p className="mt-2.5 text-sm sm:text-[15px] leading-relaxed text-[var(--ink-secondary)]">
                  Save company links, role details, priority levels, and
                  personal notes. Filter by stage, sort chronologically, and
                  search across your entire history from the top bar.
                </p>
              </div>

              <div
                data-guide-section="followups"
                className="border-t border-[var(--paper-border)] pt-5"
              >
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent-brown)]">
                  <BellRing className="h-4 w-4" />
                  <span>Recruiter Follow-ups</span>
                </div>
                <h4 className="mt-1.5 text-base font-semibold text-[var(--ink-primary)]">
                  Timely reminders and follow-up notes
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  See overdue and upcoming recruiter check-ins in one dedicated
                  queue, snooze dates with one click, and mark outreach done.
                </p>
              </div>
            </div>
          </div>

          {/* Split Showcase 2: Copy Left, Visual Right (Smart Job Fit Analyzer & Personal Career Profile) */}
          <div className="grid gap-8 sm:gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
            <div className="min-w-0 order-2 lg:order-1 space-y-6">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent-sage)]">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Smart Job Fit Analyzer</span>
                </div>
                <h3 className="mt-2 font-heading text-xl sm:text-2xl font-semibold text-[var(--ink-primary)]">
                  Compare job descriptions against your real skills
                </h3>
                <p className="mt-2.5 text-sm sm:text-[15px] leading-relaxed text-[var(--ink-secondary)]">
                  Paste any job posting to see a transparent breakdown of
                  matching skills and skill gaps based on your saved profile.
                </p>
              </div>

              <div
                data-guide-section="followups"
                className="border-t border-[var(--paper-border)] pt-5"
              >
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent-brown)]">
                  <UserCheck className="h-4 w-4" />
                  <span>Personal Career Profile</span>
                </div>
                <h4 className="mt-1.5 text-base font-semibold text-[var(--ink-primary)]">
                  Your target role, skills, and preferences in one place
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  Store your career title, years of experience, core skills,
                  preferred locations, work mode, and salary expectations.
                </p>
              </div>
            </div>

            <ScrollRevealCard delayMs={60} className="min-w-0 order-1 lg:order-2">
            <div className="rounded-2xl p-4 sm:p-6 paper-sheet paper-card-hover space-y-4">
              {/* Job Fit Score Preview */}
              <div className="rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] p-4">
                <div className="flex items-center justify-between border-b border-[var(--paper-border)] pb-3">
                  <div>
                    <div className="text-[11px] font-medium text-[var(--ink-muted)]">
                      Sample Job Fit Analysis
                    </div>
                    <div className="text-sm font-semibold text-[var(--ink-primary)]">
                      Senior Product Engineer
                    </div>
                  </div>
                  <div className="font-mono-num text-2xl font-bold text-[var(--accent-sage)]">
                    84<span className="text-xs font-normal text-[var(--ink-muted)]">/100</span>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {["✓ TypeScript", "✓ React", "✓ Next.js", "✓ Playwright"].map((s) => (
                    <span
                      key={s}
                      className="rounded-md bg-[var(--accent-sage-soft)] px-2.5 py-1 text-[11px] font-medium text-[var(--accent-sage)]"
                    >
                      {s}
                    </span>
                  ))}
                  <span className="rounded-md bg-[var(--accent-terracotta-soft)] px-2.5 py-1 text-[11px] font-medium text-[var(--accent-terracotta)]">
                    Skill Gap: GraphQL
                  </span>
                </div>
              </div>

              {/* Career Profile Preview */}
              <div className="rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] p-4 text-xs space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-[var(--ink-primary)]">
                    Career Profile Baseline
                  </span>
                  <span className="rounded-md bg-[var(--accent-sage-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-sage)]">
                    Remote / Hybrid
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-[var(--ink-muted)]">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span>4+ yrs experience • Preferred locations &amp; salary saved</span>
                </div>
              </div>
            </div>
            </ScrollRevealCard>
          </div>

          {/* Compact 3-Tool Strip: Interview Calendar, Private Resume Library, Career Analytics */}
          <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-3">
            {/* Interview Calendar */}
            <ScrollRevealCard delayMs={0} className="min-w-0 flex">
            <div
              data-guide-section="calendar"
              className="w-full rounded-2xl p-5 sm:p-6 paper-sheet paper-card-hover flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent-sage)]">
                  <CalendarDays className="h-4 w-4" />
                  <span>Interview Calendar</span>
                </div>
                <h3 className="mt-2 text-lg font-semibold text-[var(--ink-primary)]">
                  Monthly schedule &amp; day agenda
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  View upcoming interviews and follow-ups on a monthly grid with
                  a selected-day agenda and meeting links.
                </p>
              </div>
              <div className="mt-5 rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] p-3">
                <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-[var(--ink-muted)]">
                  {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                    <span key={i}>{d}</span>
                  ))}
                  {[12, 13, 14, 15, 16, 17, 18].map((day) => (
                    <span
                      key={day}
                      className={`rounded-md py-1 font-mono-num text-[11px] ${
                        day === 15
                          ? "bg-[var(--accent-sage)] font-semibold text-white"
                          : day === 13
                          ? "bg-[var(--accent-brown-soft)] text-[var(--accent-brown)] font-semibold"
                          : "text-[var(--ink-secondary)]"
                      }`}
                    >
                      {day}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            </ScrollRevealCard>

            {/* Private Resume Library */}
            <ScrollRevealCard delayMs={90} className="min-w-0 flex">
            <div
              data-guide-section="resumes"
              className="w-full rounded-2xl p-5 sm:p-6 paper-sheet paper-card-hover flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent-blue)]">
                  <FileText className="h-4 w-4" />
                  <span>Private Resume Library</span>
                </div>
                <h3 className="mt-2 text-lg font-semibold text-[var(--ink-primary)]">
                  Versioned PDF &amp; DOCX storage
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  Organize resume versions by role, attach them to applications,
                  and see which version earns interviews.
                </p>
              </div>
              <div className="mt-5 rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-semibold text-[var(--ink-primary)]">
                    Frontend_Lead_Resume
                  </span>
                  <span className="rounded bg-[var(--accent-sage-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--accent-sage)]">
                    PDF • v3.1
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between border-t border-dashed border-[var(--paper-border)] pt-2 text-[11px] text-[var(--ink-secondary)]">
                  <span>Used in 5 apps</span>
                  <span className="font-semibold text-[var(--accent-sage)]">
                    3 interviews
                  </span>
                </div>
              </div>
            </div>
            </ScrollRevealCard>

            {/* Career Analytics */}
            <ScrollRevealCard delayMs={180} className="min-w-0 flex">
            <div
              data-guide-section="analytics"
              className="w-full rounded-2xl p-5 sm:p-6 paper-sheet paper-card-hover flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent-brown)]">
                  <BarChart3 className="h-4 w-4" />
                  <span>Career Analytics</span>
                </div>
                <h3 className="mt-2 text-lg font-semibold text-[var(--ink-primary)]">
                  Conversion &amp; funnel insights
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  Track pipeline distribution, weekly application activity, and
                  interview and offer conversion rates.
                </p>
              </div>
              <div className="mt-5 space-y-2 rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] p-3.5">
                {[
                  { label: "Applied", pct: "80%" },
                  { label: "Interviews", pct: "42%" },
                  { label: "Offers", pct: "18%" },
                ].map((bar) => (
                  <div key={bar.label} className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-[var(--ink-secondary)]">{bar.label}</span>
                      <span className="font-mono-num font-semibold text-[var(--ink-primary)]">
                        {bar.pct}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[var(--paper-surface-muted)]">
                      <div
                        className="h-full rounded-full bg-[var(--accent-sage)]"
                        style={{ width: bar.pct }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            </ScrollRevealCard>
          </div>
        </div>
      </section>

      {/* 4. Workflow Section (Lightly Tinted Sage Band) */}
      <section
        id="how-it-works"
        className="paper-sage-tint border-y border-[var(--paper-border)]/80 py-16 lg:py-20"
      >
        <div className="mx-auto w-[94%] max-w-[1360px] sm:w-[92%]">
          <div className="max-w-2xl">
            <div className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-sage)]">
              Workflow
            </div>
            <h2 className="mt-2 font-heading text-2xl font-semibold sm:text-3xl lg:text-[34px] leading-[1.2]">
              A calm, repeatable rhythm for your job search
            </h2>
          </div>

          <div className="mt-8 sm:mt-10 grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-3">
            {[
              {
                step: "Step 1",
                title: "Build Your Career Profile",
                desc: "Define your target role, skills, experience, and preferences.",
                footer: "Target role & skills baseline",
              },
              {
                step: "Step 2",
                title: "Organize Your Opportunities",
                desc: "Save jobs, manage applications, and stay on top of recruiter follow-ups.",
                footer: "Kanban board & follow-up queue",
              },
              {
                step: "Step 3",
                title: "Track Your Progress",
                desc: "Prepare for interviews, review your analytics, and manage your journey toward your next opportunity.",
                footer: "Calendar & funnel insights",
              },
            ].map((item, idx) => (
              <ScrollRevealCard key={item.step} delayMs={idx * 90} className="min-w-0 flex">
              <div
                className="w-full rounded-xl p-5 sm:p-6 paper-sheet paper-card-hover flex flex-col justify-between"
              >
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-sage)]">
                    {item.step}
                  </span>
                  <h3 className="mt-2 text-lg font-semibold text-[var(--ink-primary)]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    {item.desc}
                  </p>
                </div>
                <div className="mt-5 flex items-center gap-1.5 border-t border-dashed border-[var(--paper-border)] pt-3 text-[11px] font-medium text-[var(--ink-muted)]">
                  <Calendar className="h-3.5 w-3.5 text-[var(--accent-brown)]" />
                  <span>{item.footer}</span>
                </div>
              </div>
              </ScrollRevealCard>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
