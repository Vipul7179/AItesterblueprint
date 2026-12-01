"use client";

import React, { useMemo } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";
import { TrendingUp, Target, Award, Layers } from "lucide-react";
import { useJobTracker } from "@/hooks/useJobTracker";
import { parseLocalDate } from "@/lib/utils/date";
import type { JobStatus } from "@/types";

const STATUSES: JobStatus[] = [
  "Wishlist",
  "Applied",
  "Follow-up",
  "Interview",
  "Offer",
  "Rejected",
];

const COLORS = ["#8a8275", "#4e6e8e", "#8c6239", "#5c7a67", "#10b981", "#c46b54"];

export function AnalyticsView() {
  const { jobs, resumes } = useJobTracker();

  const metrics = useMemo(() => {
    const submitted = jobs.filter((j) => j.status !== "Wishlist").length;
    const interviewed = jobs.filter(
      (j) =>
        j.status === "Interview" ||
        j.status === "Offer" ||
        Boolean(j.interviewDate)
    ).length;
    const offers = jobs.filter((j) => j.status === "Offer").length;
    const interviewRate =
      submitted > 0 ? Math.round((interviewed / submitted) * 100) : 0;
    const offerRate =
      interviewed > 0 ? Math.round((offers / interviewed) * 100) : 0;

    return { submitted, interviewed, offers, interviewRate, offerRate };
  }, [jobs]);

  const byStatus = useMemo(
    () =>
      STATUSES.map((status, idx) => ({
        name: status,
        value: jobs.filter((j) => j.status === status).length,
        color: COLORS[idx],
      })),
    [jobs]
  );

  const byWeek = useMemo(() => {
    const weekMap = new Map<string, number>();
    for (const job of jobs) {
      const d = parseLocalDate(job.dateAdded);
      if (!d) continue;
      // Start of week (Monday)
      const day = d.getDay();
      const diff = d.getDate() - day + (day === 0 ? -6 : 1);
      const monday = new Date(d.getFullYear(), d.getMonth(), diff);
      const key = monday.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      weekMap.set(key, (weekMap.get(key) || 0) + 1);
    }
    return Array.from(weekMap.entries()).map(([week, applications]) => ({
      week,
      applications,
    }));
  }, [jobs]);

  const resumePerformance = useMemo(() => {
    const counts = new Map<
      string,
      { name: string; total: number; interviews: number; offers: number }
    >();
    for (const r of resumes) {
      counts.set(r.name, { name: r.name, total: 0, interviews: 0, offers: 0 });
    }
    for (const j of jobs) {
      if (!j.resumeUsed) continue;
      const entry = counts.get(j.resumeUsed) || {
        name: j.resumeUsed,
        total: 0,
        interviews: 0,
        offers: 0,
      };
      entry.total += 1;
      if (j.status === "Interview" || j.status === "Offer" || j.interviewDate) {
        entry.interviews += 1;
      }
      if (j.status === "Offer") {
        entry.offers += 1;
      }
      counts.set(j.resumeUsed, entry);
    }
    return Array.from(counts.values());
  }, [jobs, resumes]);

  const progressSteps = [
    { label: "Total Saved", count: jobs.length, pct: jobs.length > 0 ? 100 : 0 },
    {
      label: "Applied",
      count: metrics.submitted,
      pct: jobs.length > 0 ? Math.round((metrics.submitted / jobs.length) * 100) : 0,
    },
    {
      label: "Interviews",
      count: metrics.interviewed,
      pct: jobs.length > 0 ? Math.round((metrics.interviewed / jobs.length) * 100) : 0,
    },
    {
      label: "Offers",
      count: metrics.offers,
      pct: jobs.length > 0 ? Math.round((metrics.offers / jobs.length) * 100) : 0,
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl p-5 paper-sheet">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--ink-muted)]">
            <TrendingUp className="h-4 w-4 text-[var(--accent-sage)]" />
            <span>Interview Conversion</span>
          </div>
          <div className="font-mono-num mt-2 text-3xl font-bold text-[var(--ink-primary)]">
            {metrics.interviewRate}%
          </div>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            {metrics.interviewed} of {metrics.submitted} submitted applications
          </p>
        </div>

        <div className="rounded-2xl p-5 paper-sheet">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--ink-muted)]">
            <Award className="h-4 w-4 text-emerald-600" />
            <span>Offer Conversion</span>
          </div>
          <div className="font-mono-num mt-2 text-3xl font-bold text-[var(--ink-primary)]">
            {metrics.offerRate}%
          </div>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            {metrics.offers} offer(s) from {metrics.interviewed} interviews
          </p>
        </div>

        <div className="rounded-2xl p-5 paper-sheet">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--ink-muted)]">
            <Target className="h-4 w-4 text-[var(--accent-blue)]" />
            <span>Active Pipeline</span>
          </div>
          <div className="font-mono-num mt-2 text-3xl font-bold text-[var(--ink-primary)]">
            {
              jobs.filter(
                (j) => j.status !== "Rejected" && j.status !== "Offer"
              ).length
            }
          </div>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            Wishlist, Applied, Follow-up & Interview
          </p>
        </div>

        <div className="rounded-2xl p-5 paper-sheet">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--ink-muted)]">
            <Layers className="h-4 w-4 text-[var(--accent-brown)]" />
            <span>Resumes Tracked</span>
          </div>
          <div className="font-mono-num mt-2 text-3xl font-bold text-[var(--ink-primary)]">
            {resumes.length}
          </div>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            Stored securely in Resume Library
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl p-5 paper-sheet">
          <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
            Pipeline Distribution
          </h3>
          <p className="text-xs text-[var(--ink-muted)]">
            Share of applications by current stage
          </p>
          <div className="mt-4 h-64 w-full">
            {jobs.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-[var(--ink-muted)]">
                No application data available yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={byStatus.filter((s) => s.value > 0)}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={55}
                    outerRadius={88}
                    paddingAngle={3}
                  >
                    {byStatus
                      .filter((s) => s.value > 0)
                      .map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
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
            )}
          </div>
          <div className="mt-2 flex flex-wrap justify-center gap-3">
            {byStatus.map((s) => (
              <div key={s.name} className="flex items-center gap-1.5 text-xs">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: s.color }}
                />
                <span className="text-[var(--ink-secondary)]">
                  {s.name} ({s.value})
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl p-5 paper-sheet">
          <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
            Weekly Application Activity
          </h3>
          <p className="text-xs text-[var(--ink-muted)]">
            Applications logged per week
          </p>
          <div className="mt-4 h-64 w-full">
            {byWeek.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-[var(--ink-muted)]">
                Log jobs to view weekly momentum.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={byWeek}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--paper-border)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="week"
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
                  <Line
                    type="monotone"
                    dataKey="applications"
                    stroke="#8c6239"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: "#8c6239" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Funnel Progress & Resume Performance */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl p-5 paper-sheet">
          <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
            Job Search Funnel Progress
          </h3>
          <div className="mt-4 space-y-4">
            {progressSteps.map((step) => (
              <div key={step.label}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[var(--ink-primary)]">
                    {step.label}
                  </span>
                  <span className="font-mono-num text-[var(--ink-muted)]">
                    {step.count} ({step.pct}%)
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[var(--paper-surface-muted)]">
                  <div
                    className="h-full rounded-full bg-[var(--accent-sage)] transition-all duration-500"
                    style={{ width: `${step.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl p-5 paper-sheet">
          <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
            Resume Version Performance
          </h3>
          <div className="mt-4 h-56 w-full">
            {resumePerformance.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-[var(--ink-muted)]">
                Associate resumes with applications to compare performance.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={resumePerformance}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--paper-border)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 10, fill: "var(--ink-muted)" }}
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
                  <Bar dataKey="total" name="Applications" fill="#4e6e8e" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="interviews" name="Interviews" fill="#5c7a67" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
