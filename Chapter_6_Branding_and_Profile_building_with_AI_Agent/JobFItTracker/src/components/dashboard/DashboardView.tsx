"use client";

import React, { useMemo } from "react";
import { motion } from "framer-motion";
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
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
  Cell,
} from "recharts";
import { useJobTracker } from "@/hooks/useJobTracker";
import {
  daysUntilLocal,
  formatDisplayDate,
  formatRelativeTimestamp,
  getGreeting,
  parseLocalDate,
} from "@/lib/utils/date";
import type { JobStatus, NavSection } from "@/types";
import { StatusBadge } from "@/components/ui/Badge";

interface DashboardViewProps {
  onNavigate: (section: NavSection) => void;
  onOpenAddJob: () => void;
  onSelectJobId: (id: string) => void;
}

const STATUS_ORDER: JobStatus[] = [
  "Wishlist",
  "Applied",
  "Follow-up",
  "Interview",
  "Offer",
  "Rejected",
];

const STATUS_COLORS: Record<JobStatus, string> = {
  Wishlist: "#8a8275",
  Applied: "#4e6e8e",
  "Follow-up": "#8c6239",
  Interview: "#5c7a67",
  Offer: "#10b981",
  Rejected: "#c46b54",
};

export function DashboardView({
  onNavigate,
  onOpenAddJob,
  onSelectJobId,
}: DashboardViewProps) {
  const { jobs, columns, activities, settings, loadDemoData } = useJobTracker();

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

    return {
      total,
      submitted,
      interviews,
      offers,
      rejected,
      pendingFollowUps,
    };
  }, [jobs]);

  const statusChartData = useMemo(() => {
    return columns.map((col) => ({
      status: col.title,
      count: jobs.filter((j) => j.status === col.title).length,
      color: STATUS_COLORS[col.title] || "#4f6d58",
    }));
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
      .slice(-10)
      .map(([date, count]) => ({ date, count }));
  }, [jobs]);

  const upcomingFollowUps = useMemo(() => {
    return jobs
      .filter((j) => Boolean(j.followUpDate || j.interviewDate) && !j.followUpCompleted)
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

  const statCards = [
    {
      label: "Total Jobs",
      value: stats.total,
      icon: Briefcase,
      accent: "text-[var(--ink-primary)] bg-[var(--paper-surface-muted)]",
    },
    {
      label: "Applied",
      value: stats.submitted,
      icon: Send,
      accent: "text-[var(--accent-blue)] bg-[var(--accent-blue-soft)]",
    },
    {
      label: "Interviews",
      value: stats.interviews,
      icon: CalendarCheck,
      accent: "text-[var(--accent-sage)] bg-[var(--accent-sage-soft)]",
    },
    {
      label: "Offers",
      value: stats.offers,
      icon: Award,
      accent: "text-emerald-700 dark:text-emerald-400 bg-emerald-500/12",
    },
    {
      label: "Rejected",
      value: stats.rejected,
      icon: XCircle,
      accent: "text-[var(--accent-terracotta)] bg-[var(--accent-terracotta-soft)]",
    },
    {
      label: "Pending Follow-ups",
      value: stats.pendingFollowUps,
      icon: BellRing,
      accent: "text-[var(--accent-brown)] bg-[var(--accent-brown-soft)]",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="rounded-2xl p-5 sm:p-6 paper-sheet"
      >
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="text-xs font-medium text-[var(--accent-brown)]">
              {todayFormatted}
            </div>
            <h2 className="mt-1 text-xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-2xl">
              {getGreeting()}
              {settings.displayName?.trim()
                ? `, ${settings.displayName.trim().split(" ")[0]}`
                : ""}
              ! Ready for your next opportunity?
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">
              Your career journey, organized one opportunity at a time.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {jobs.length === 0 && (
              <button
                type="button"
                onClick={loadDemoData}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--paper-border-strong)] bg-[var(--paper-bg)] px-3.5 py-2 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--paper-surface-muted)]"
              >
                <Briefcase className="h-3.5 w-3.5 text-[var(--accent-brown)]" />
                <span>Try Demo Data</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenAddJob}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-sage)] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-105"
            >
              <Plus className="h-4 w-4" />
              <span>Log New Application</span>
            </button>
          </div>
        </div>
      </motion.section>

      {/* 6 Statistics Cards */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.04 }}
              className="rounded-2xl p-4 paper-sheet paper-card-hover"
            >
              <div className="flex items-center justify-between">
                <span
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-xl ${card.accent}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <div className="font-mono-num mt-3 text-2xl font-bold text-[var(--ink-primary)]">
                {card.value}
              </div>
              <div className="mt-0.5 text-xs font-medium text-[var(--ink-muted)] leading-snug">
                {card.label}
              </div>
            </motion.div>
          );
        })}
      </section>

      {/* Visual Analytics Row */}
      <section className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl p-5 paper-sheet">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                Applications by Status
              </h3>
              <p className="text-xs text-[var(--ink-muted)]">
                Live breakdown across your 6 pipeline stages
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
          <div className="mt-4 h-60 w-full">
            {jobs.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-[var(--ink-muted)]">
                Add your first job to see status distribution.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusChartData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--paper-border)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="status"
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
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {statusChartData.map((entry) => (
                      <Cell key={entry.status} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-2xl p-5 paper-sheet">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                Applications Over Time
              </h3>
              <p className="text-xs text-[var(--ink-muted)]">
                Daily tracking activity based on date added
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
          <div className="mt-4 h-60 w-full">
            {timelineData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-[var(--ink-muted)]">
                Your application timeline will appear here.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timelineData}>
                  <defs>
                    <linearGradient id="sageFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#5c7a67" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#5c7a67" stopOpacity={0.02} />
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
                    stroke="#5c7a67"
                    strokeWidth={2}
                    fill="url(#sageFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </section>

      {/* Bottom Row: Upcoming Follow-ups & Recent Activity */}
      <section className="grid gap-5 lg:grid-cols-2">
        {/* Upcoming Follow-ups & Interviews */}
        <div className="rounded-2xl p-5 paper-sheet">
          <div className="flex items-center justify-between border-b border-[var(--paper-border)] pb-3">
            <div>
              <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                Upcoming Follow-ups & Interviews
              </h3>
              <p className="text-xs text-[var(--ink-muted)]">
                Click any item to open full application details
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
          <div className="mt-3 space-y-2">
            {upcomingFollowUps.length === 0 ? (
              <p className="py-8 text-center text-xs text-[var(--ink-muted)]">
                No upcoming follow-ups or interviews scheduled.
              </p>
            ) : (
              upcomingFollowUps.map((job) => {
                const targetDate = job.interviewDate || job.followUpDate;
                const diff = daysUntilLocal(targetDate);
                const isInterview = Boolean(job.interviewDate);
                return (
                  <button
                    key={job.id}
                    type="button"
                    onClick={() => onSelectJobId(job.id)}
                    className="flex w-full items-center justify-between rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)]/70 p-3 text-left transition hover:border-[var(--accent-sage)]/50 hover:bg-[var(--paper-surface-muted)]/60"
                  >
                    <div className="min-w-0 pr-3">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-semibold text-[var(--ink-primary)]">
                          {job.companyName}
                        </span>
                        <StatusBadge status={job.status} />
                      </div>
                      <div className="mt-0.5 truncate text-xs text-[var(--ink-secondary)]">
                        {job.jobTitle} •{" "}
                        {isInterview
                          ? `Interview (${job.interviewRound || job.interviewType || "Scheduled"})`
                          : "Recruiter Follow-up"}
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <div className="font-mono-num text-xs font-semibold text-[var(--ink-primary)]">
                        {formatDisplayDate(targetDate)}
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

        {/* Recent Activity */}
        <div className="rounded-2xl p-5 paper-sheet">
          <div className="flex items-center justify-between border-b border-[var(--paper-border)] pb-3">
            <div>
              <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                Recent Journal Activity
              </h3>
              <p className="text-xs text-[var(--ink-muted)]">
                Automatic log of your latest updates
              </p>
            </div>
          </div>
          <div className="mt-3 space-y-2.5">
            {activities.length === 0 ? (
              <p className="py-8 text-center text-xs text-[var(--ink-muted)]">
                Activity will be recorded as you add and update jobs.
              </p>
            ) : (
              activities.slice(0, 7).map((act) => (
                <div
                  key={act.id}
                  onClick={() => act.jobId && onSelectJobId(act.jobId)}
                  className={`flex items-start justify-between gap-3 rounded-xl px-3 py-2 ${
                    act.jobId
                      ? "cursor-pointer hover:bg-[var(--paper-surface-muted)]/60"
                      : ""
                  }`}
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[var(--accent-sage)]" />
                    <span className="text-xs leading-relaxed text-[var(--ink-primary)]">
                      {act.description}
                    </span>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-[var(--ink-muted)]">
                    <Clock className="h-3 w-3" />
                    {formatRelativeTimestamp(act.timestamp)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
