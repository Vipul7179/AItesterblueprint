"use client";

import React, { useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Briefcase,
  Send,
  CalendarCheck,
  Award,
  XCircle,
  BellRing,
  ArrowUpRight,
  Clock,
  Plus,
  FileText,
  Kanban,
  Calendar,
  Sparkles,
} from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
  XAxis,
  YAxis,
} from "recharts";
import { useJobTracker } from "@/hooks/useJobTracker";
import {
  daysUntilLocal,
  formatDisplayDate,
  formatRelativeTimestamp,
  getGreeting,
  parseLocalDate,
} from "@/lib/utils/date";
import type { NavSection } from "@/types";
import { StatusBadge } from "@/components/ui/Badge";

interface DashboardViewProps {
  onNavigate: (section: NavSection) => void;
  onOpenAddJob: () => void;
  onSelectJobId: (id: string) => void;
}

const STATUS_COLORS: Record<string, string> = {
  Wishlist: "#847c70",
  Applied: "#4c6b8a",
  "Follow-up": "#876038",
  Interview: "#4f6d58",
  Offer: "#10b981",
  Rejected: "#be6650",
};

export function DashboardView({
  onNavigate,
  onOpenAddJob,
  onSelectJobId,
}: DashboardViewProps) {
  const prefersReduced = useReducedMotion();
  const { jobs, columns, activities, settings, isGuest, loadDemoData } =
    useJobTracker();

  const stats = useMemo(() => {
    const total = jobs.length;
    const submitted = jobs.filter((j) => j.status !== "Wishlist").length;
    const interviews = jobs.filter(
      (j) => j.status === "Interview" || Boolean(j.interviewDate)
    ).length;
    const offers = jobs.filter((j) => j.status === "Offer").length;
    const rejected = jobs.filter((j) => j.status === "Rejected").length;
    const pendingFollowUps = jobs.filter(
      (j) => Boolean(j.followUpDate) && !j.followUpCompleted
    ).length;
    const overdueFollowUps = jobs.filter((j) => {
      if (!j.followUpDate || j.followUpCompleted) return false;
      const d = daysUntilLocal(j.followUpDate);
      return d !== null && d < 0;
    }).length;

    return {
      total,
      submitted,
      interviews,
      offers,
      rejected,
      pendingFollowUps,
      overdueFollowUps,
    };
  }, [jobs]);

  const statusChartData = useMemo(() => {
    return columns
      .map((col) => ({
        status: col.title,
        count: jobs.filter((j) => j.status === col.title).length,
        color: STATUS_COLORS[col.title] || "#4f6d58",
      }))
      .filter((d) => d.count > 0);
  }, [jobs, columns]);

  const timelineData = useMemo(() => {
    const map = new Map<string, number>();
    const sorted = [...jobs].sort((a, b) =>
      (a.dateAdded || "").localeCompare(b.dateAdded || "")
    );
    for (const j of sorted) {
      const d = parseLocalDate(j.dateAdded);
      if (!d) continue;
      const label = d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      map.set(label, (map.get(label) || 0) + 1);
    }
    return Array.from(map.entries())
      .slice(-12)
      .map(([date, count]) => ({ date, count }));
  }, [jobs]);

  const upcomingSchedule = useMemo(() => {
    return jobs
      .filter(
        (j) =>
          Boolean(j.interviewDate) ||
          (Boolean(j.followUpDate) && !j.followUpCompleted)
      )
      .sort((a, b) => {
        const da = a.interviewDate || a.followUpDate || "9999-99-99";
        const db = b.interviewDate || b.followUpDate || "9999-99-99";
        return da.localeCompare(db);
      })
      .slice(0, 6);
  }, [jobs]);

  const todayFormatted = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const firstName = settings.displayName?.trim()
    ? settings.displayName.trim().split(/\s+/)[0]
    : isGuest
    ? "Guest"
    : "";

  const statCards: {
    label: string;
    value: number;
    sublabel: string;
    icon: React.ComponentType<{ className?: string }>;
    iconTone: string;
    barTone: string;
    targetSection: NavSection;
  }[] = [
    {
      label: "Total Jobs",
      value: stats.total,
      sublabel: stats.total === 1 ? "1 role tracked" : `${stats.total} roles tracked`,
      icon: Briefcase,
      iconTone: "text-[var(--ink-primary)] bg-[var(--paper-surface-muted)]",
      barTone: "bg-[var(--paper-border-strong)]",
      targetSection: "applications",
    },
    {
      label: "Applied",
      value: stats.submitted,
      sublabel:
        stats.total > 0
          ? `${Math.round((stats.submitted / stats.total) * 100)}% of pipeline`
          : "Active submissions",
      icon: Send,
      iconTone: "text-[var(--accent-blue)] bg-[var(--accent-blue-soft)]",
      barTone: "bg-[var(--accent-blue)]",
      targetSection: "board",
    },
    {
      label: "Interviews",
      value: stats.interviews,
      sublabel:
        stats.submitted > 0
          ? `${Math.round((stats.interviews / stats.submitted) * 100)}% conversion`
          : "Scheduled rounds",
      icon: CalendarCheck,
      iconTone: "text-[var(--accent-sage)] bg-[var(--accent-sage-soft)]",
      barTone: "bg-[var(--accent-sage)]",
      targetSection: "calendar",
    },
    {
      label: "Offers",
      value: stats.offers,
      sublabel:
        stats.offers > 0 ? "Ready to review" : "Target milestone",
      icon: Award,
      iconTone: "text-emerald-700 dark:text-emerald-400 bg-emerald-500/12",
      barTone: "bg-emerald-600",
      targetSection: "analytics",
    },
    {
      label: "Rejected",
      value: stats.rejected,
      sublabel:
        stats.total > 0
          ? `${Math.round((stats.rejected / stats.total) * 100)}% closed`
          : "Closed roles",
      icon: XCircle,
      iconTone:
        "text-[var(--accent-terracotta)] bg-[var(--accent-terracotta-soft)]",
      barTone: "bg-[var(--accent-terracotta)]",
      targetSection: "applications",
    },
    {
      label: "Pending Follow-ups",
      value: stats.pendingFollowUps,
      sublabel:
        stats.overdueFollowUps > 0
          ? `${stats.overdueFollowUps} overdue`
          : "Up to date",
      icon: BellRing,
      iconTone: "text-[var(--accent-brown)] bg-[var(--accent-brown-soft)]",
      barTone: "bg-[var(--accent-brown)]",
      targetSection: "followups",
    },
  ];

  return (
    <div className="space-y-6">
      {/* 1. Welcome Section */}
      <motion.section
        initial={prefersReduced ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="rounded-2xl p-5 sm:p-6 paper-sheet"
      >
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--accent-brown)]">
              <Calendar className="h-3.5 w-3.5 shrink-0" />
              <span>{todayFormatted}</span>
              {isGuest && (
                <span className="rounded-full border border-[var(--paper-border)] bg-[var(--paper-bg)] px-2 py-0.5 text-[11px] text-[var(--ink-secondary)]">
                  Guest Workspace
                </span>
              )}
            </div>

            <h2 className="mt-1.5 font-heading text-xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-2xl">
              {getGreeting()}
              {firstName ? `, ${firstName}` : ""}!
            </h2>

            <p className="mt-1 text-sm text-[var(--ink-secondary)]">
              {jobs.length === 0
                ? "Start tracking target roles, tailored resumes, and interview milestones in one calm place."
                : "Stay focused on your active pipeline, upcoming interviews, and timely recruiter follow-ups."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenAddJob}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-sage)] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:brightness-105 active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" />
              <span>Add Job</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate("resumes")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--paper-border-strong)] bg-[var(--paper-bg)] px-3.5 py-2 text-xs font-semibold text-[var(--ink-primary)] transition hover:bg-[var(--paper-surface-muted)] active:scale-[0.98]"
            >
              <FileText className="h-3.5 w-3.5 text-[var(--accent-brown)]" />
              <span>Upload Resume</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate("board")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--paper-border-strong)] bg-[var(--paper-bg)] px-3.5 py-2 text-xs font-semibold text-[var(--ink-primary)] transition hover:bg-[var(--paper-surface-muted)] active:scale-[0.98]"
            >
              <Kanban className="h-3.5 w-3.5 text-[var(--accent-sage)]" />
              <span>View Job Board</span>
            </button>

            {jobs.length === 0 && (
              <button
                type="button"
                onClick={loadDemoData}
                className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-[var(--paper-border-strong)] px-3 py-2 text-xs font-medium text-[var(--ink-secondary)] transition hover:bg-[var(--paper-surface-muted)] hover:text-[var(--ink-primary)]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[var(--accent-brown)]" />
                <span>Try Demo Data</span>
              </button>
            )}
          </div>
        </div>
      </motion.section>

      {/* 2. Six Statistics KPI Cards */}
      <section
        aria-label="Key career statistics"
        className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6"
      >
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.button
              key={card.label}
              type="button"
              onClick={() => onNavigate(card.targetSection)}
              initial={prefersReduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: prefersReduced ? 0 : idx * 0.03 }}
              className="group relative flex flex-col justify-between overflow-hidden rounded-2xl p-4 text-left paper-sheet paper-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sage)]"
            >
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 top-0 h-1 ${card.barTone} opacity-80`}
              />

              <div className="flex w-full items-center justify-between pt-0.5">
                <span
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-xl ${card.iconTone}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[var(--ink-muted)] opacity-0 transition group-hover:opacity-100" />
              </div>

              <div className="mt-3">
                <div className="font-mono-num text-3xl font-bold tracking-tight text-[var(--ink-primary)]">
                  {card.value}
                </div>
                <div className="mt-0.5 text-xs font-semibold text-[var(--ink-primary)] leading-snug">
                  {card.label}
                </div>
                <div className="mt-0.5 truncate text-[11px] text-[var(--ink-muted)]">
                  {card.sublabel}
                </div>
              </div>
            </motion.button>
          );
        })}
      </section>

      {/* 3. Application Analytics (Donut + Activity Over Time) */}
      <section className="grid gap-5 lg:grid-cols-2">
        {/* Donut Chart: Applications by Status */}
        <div className="rounded-2xl p-5 paper-sheet">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                Applications by Status
              </h3>
              <p className="text-xs text-[var(--ink-muted)]">
                Live distribution across your pipeline stages
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("analytics")}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-sage)] hover:underline"
            >
              <span>Full Analytics</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-4 min-h-[220px]">
            {statusChartData.length === 0 ? (
              <div className="flex h-[220px] flex-col items-center justify-center rounded-xl border border-dashed border-[var(--paper-border-strong)] paper-ruled px-4 text-center">
                <Briefcase className="h-7 w-7 text-[var(--ink-muted)]/70" />
                <p className="mt-2 text-xs font-semibold text-[var(--ink-primary)]">
                  No applications tracked yet
                </p>
                <p className="mt-0.5 max-w-xs text-[11px] text-[var(--ink-muted)]">
                  Add your first job application to see a live stage breakdown.
                </p>
                <button
                  type="button"
                  onClick={onOpenAddJob}
                  className="mt-3 inline-flex items-center gap-1 rounded-lg bg-[var(--accent-sage)] px-3 py-1.5 text-[11px] font-semibold text-white hover:brightness-105"
                >
                  <Plus className="h-3 w-3" />
                  <span>Add First Job</span>
                </button>
              </div>
            ) : (
              <div className="grid items-center gap-4 sm:grid-cols-[190px_1fr]">
                <div className="relative h-[200px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusChartData}
                        dataKey="count"
                        nameKey="status"
                        cx="50%"
                        cy="50%"
                        innerRadius={54}
                        outerRadius={78}
                        paddingAngle={3}
                        stroke="var(--paper-surface)"
                        strokeWidth={2}
                      >
                        {statusChartData.map((entry) => (
                          <Cell key={entry.status} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--paper-surface)",
                          border: "1px solid var(--paper-border)",
                          borderRadius: "12px",
                          fontSize: "12px",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-mono-num text-xl font-bold text-[var(--ink-primary)]">
                      {stats.total}
                    </span>
                    <span className="text-[10px] font-medium text-[var(--ink-muted)]">
                      Total
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  {statusChartData.map((item) => {
                    const pct =
                      stats.total > 0
                        ? Math.round((item.count / stats.total) * 100)
                        : 0;
                    return (
                      <div
                        key={item.status}
                        className="flex items-center justify-between rounded-lg border border-[var(--paper-border)] bg-[var(--paper-bg)]/60 px-3 py-1.5 text-xs"
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: item.color }}
                          />
                          <span className="truncate font-medium text-[var(--ink-primary)]">
                            {item.status}
                          </span>
                        </span>
                        <span className="font-mono-num shrink-0 font-semibold text-[var(--ink-secondary)]">
                          {item.count}{" "}
                          <span className="text-[11px] font-normal text-[var(--ink-muted)]">
                            ({pct}%)
                          </span>
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Area Chart: Application Activity Over Time */}
        <div className="rounded-2xl p-5 paper-sheet">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                Application Activity Over Time
              </h3>
              <p className="text-xs text-[var(--ink-muted)]">
                Daily tracking volume based on date added
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("board")}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-sage)] hover:underline"
            >
              <span>Open Board</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-4 h-[220px] w-full">
            {timelineData.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-[var(--paper-border-strong)] paper-ruled px-4 text-center">
                <CalendarCheck className="h-7 w-7 text-[var(--ink-muted)]/70" />
                <p className="mt-2 text-xs font-semibold text-[var(--ink-primary)]">
                  Your activity timeline is empty
                </p>
                <p className="mt-0.5 max-w-xs text-[11px] text-[var(--ink-muted)]">
                  As you log applications, your daily cadence will appear here.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate("board")}
                  className="mt-3 inline-flex items-center gap-1 rounded-lg border border-[var(--paper-border-strong)] bg-[var(--paper-surface)] px-3 py-1.5 text-[11px] font-semibold text-[var(--ink-primary)] hover:bg-[var(--paper-surface-muted)]"
                >
                  <span>Open Job Board</span>
                </button>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timelineData}>
                  <defs>
                    <linearGradient id="sageFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f6d58" stopOpacity={0.32} />
                      <stop offset="95%" stopColor="#4f6d58" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--paper-border)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11, fill: "var(--ink-muted)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: "var(--ink-muted)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--paper-surface)",
                      border: "1px solid var(--paper-border)",
                      borderRadius: "12px",
                      fontSize: "12px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="count"
                    stroke="#4f6d58"
                    strokeWidth={2}
                    fill="url(#sageFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </section>

      {/* 4 & 5. Upcoming Follow-ups/Interviews + Recent Journal Activity */}
      <section className="grid gap-5 lg:grid-cols-2">
        {/* Upcoming Follow-ups & Interviews */}
        <div className="rounded-2xl p-5 paper-sheet">
          <div className="flex items-center justify-between border-b border-[var(--paper-border)] pb-3">
            <div>
              <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                Upcoming Follow-ups &amp; Interviews
              </h3>
              <p className="text-xs text-[var(--ink-muted)]">
                Select any item to inspect full application details
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("followups")}
              className="text-xs font-medium text-[var(--accent-sage)] hover:underline"
            >
              Manage
            </button>
          </div>

          <div className="mt-3.5 space-y-2.5">
            {upcomingSchedule.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--paper-border-strong)] paper-ruled px-4 py-8 text-center">
                <BellRing className="h-6 w-6 text-[var(--ink-muted)]/70" />
                <p className="mt-2 text-xs font-semibold text-[var(--ink-primary)]">
                  No follow-ups or interviews scheduled
                </p>
                <p className="mt-0.5 max-w-xs text-[11px] text-[var(--ink-muted)]">
                  Add a follow-up or interview date on any application to stay
                  ahead.
                </p>
                <button
                  type="button"
                  onClick={onOpenAddJob}
                  className="mt-3 inline-flex items-center gap-1 rounded-lg border border-[var(--paper-border-strong)] bg-[var(--paper-surface)] px-3 py-1.5 text-[11px] font-semibold text-[var(--ink-primary)] hover:bg-[var(--paper-surface-muted)]"
                >
                  <Plus className="h-3 w-3" />
                  <span>Add Application</span>
                </button>
              </div>
            ) : (
              upcomingSchedule.map((job) => {
                const targetDate = job.interviewDate || job.followUpDate;
                const diff = daysUntilLocal(targetDate);
                const isInterview = Boolean(job.interviewDate);
                return (
                  <button
                    key={job.id}
                    type="button"
                    onClick={() => onSelectJobId(job.id)}
                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)]/70 p-3 text-left transition hover:border-[var(--accent-sage)]/55 hover:bg-[var(--paper-surface-muted)]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sage)]"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span
                        aria-hidden="true"
                        className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${
                          isInterview
                            ? "bg-[var(--accent-sage)]"
                            : "bg-[var(--accent-brown)]"
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="truncate text-sm font-semibold text-[var(--ink-primary)]">
                            {job.companyName}
                          </span>
                          <StatusBadge status={job.status} />
                        </div>
                        <div className="mt-0.5 truncate text-xs text-[var(--ink-secondary)]">
                          {job.jobTitle} •{" "}
                          {isInterview
                            ? `Interview (${
                                job.interviewRound ||
                                job.interviewType ||
                                "Scheduled"
                              })`
                            : "Recruiter Follow-up"}
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <div className="font-mono-num text-xs font-semibold text-[var(--ink-primary)]">
                        {formatDisplayDate(targetDate)}
                        {isInterview && job.interviewTime
                          ? ` • ${job.interviewTime}`
                          : ""}
                      </div>
                      {diff !== null && (
                        <div
                          className={`text-[11px] font-medium ${
                            diff < 0
                              ? "text-[var(--accent-terracotta)]"
                              : diff <= 2
                              ? "text-[var(--accent-brown)]"
                              : "text-[var(--accent-sage)]"
                          }`}
                        >
                          {diff < 0
                            ? `${Math.abs(diff)}d overdue`
                            : diff === 0
                            ? "Today"
                            : `In ${diff}d`}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Recent Journal Activity */}
        <div className="rounded-2xl p-5 paper-sheet">
          <div className="flex items-center justify-between border-b border-[var(--paper-border)] pb-3">
            <div>
              <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                Recent Journal Activity
              </h3>
              <p className="text-xs text-[var(--ink-muted)]">
                Chronological log of your real workspace updates
              </p>
            </div>
          </div>

          <div className="mt-3.5">
            {activities.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--paper-border-strong)] paper-ruled px-4 py-8 text-center">
                <Clock className="h-6 w-6 text-[var(--ink-muted)]/70" />
                <p className="mt-2 text-xs font-semibold text-[var(--ink-primary)]">
                  No journal activity yet
                </p>
                <p className="mt-0.5 max-w-xs text-[11px] text-[var(--ink-muted)]">
                  Adding applications, changing stages, and scheduling interviews
                  will be logged here automatically.
                </p>
              </div>
            ) : (
              <div className="relative ml-2 space-y-1 border-l border-[var(--paper-border)] pl-4">
                {activities.slice(0, 7).map((act) => {
                  const inner = (
                    <>
                      <span
                        aria-hidden="true"
                        className="absolute -left-[21px] top-3 h-2.5 w-2.5 rounded-full border-2 border-[var(--paper-surface)] bg-[var(--accent-sage)]"
                      />
                      <span className="text-xs leading-relaxed text-[var(--ink-primary)]">
                        {act.description}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-[var(--ink-muted)]">
                        <Clock className="h-3 w-3" />
                        {formatRelativeTimestamp(act.timestamp)}
                      </span>
                    </>
                  );

                  if (act.jobId) {
                    return (
                      <button
                        key={act.id}
                        type="button"
                        onClick={() => onSelectJobId(act.jobId!)}
                        className="relative flex w-full items-start justify-between gap-3 rounded-xl px-2.5 py-2 text-left transition hover:bg-[var(--paper-surface-muted)]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sage)]"
                      >
                        {inner}
                      </button>
                    );
                  }

                  return (
                    <div
                      key={act.id}
                      className="relative flex items-start justify-between gap-3 rounded-xl px-2.5 py-2"
                    >
                      {inner}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
