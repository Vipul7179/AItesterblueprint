"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Briefcase,
  Kanban,
  Bell,
  CalendarDays,
  BarChart3,
  FileText,
  Settings,
  Plus,
  Search,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  Sun,
  Moon,
  BookOpen,
  Trash2,
  LogOut,
  LogIn,
  User,
} from "lucide-react";
import type { NavSection } from "@/types";
import { useJobTracker } from "@/hooks/useJobTracker";
import { daysUntilLocal } from "@/lib/utils/date";
import { cn } from "@/lib/utils/cn";
import { AuthModal, type AuthModalMode } from "@/components/auth/AuthModal";

interface AppShellProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenAddJob: () => void;
  onSelectJobId: (id: string) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  tourId?: string;
}> = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, tourId: "tour-dashboard" },
  { id: "board", label: "Job Board", icon: Kanban, tourId: "tour-board" },
  { id: "applications", label: "My Applications", icon: Briefcase },
  { id: "followups", label: "Follow-ups", icon: Bell, tourId: "tour-followups" },
  { id: "resumes", label: "Resume Library", icon: FileText, tourId: "tour-resumes" },
  { id: "calendar", label: "Interview Calendar", icon: CalendarDays },
  { id: "analytics", label: "Analytics", icon: BarChart3, tourId: "tour-analytics" },
  { id: "settings", label: "Settings", icon: Settings, tourId: "tour-settings" },
];

const PAGE_TITLES: Record<NavSection, string> = {
  dashboard: "Dashboard",
  applications: "My Applications",
  board: "Kanban Job Board",
  followups: "Follow-ups & Reminders",
  calendar: "Interview Calendar",
  analytics: "Analytics & Insights",
  "fit-analyzer": "Smart Job Fit Analyzer",
  resumes: "Resume Library",
  settings: "Settings & Data",
};

export function AppShell({
  activeSection,
  onNavigate,
  searchQuery,
  onSearchChange,
  onOpenAddJob,
  onSelectJobId,
  children,
}: AppShellProps) {
  const {
    jobs,
    settings,
    isGuest,
    updateSettings,
    hasDemoData,
    removeDemoData,
    signOut,
  } = useJobTracker();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>("signup");

  const upcomingFollowUps = jobs.filter((j) => {
    if (!j.followUpDate || j.followUpCompleted) return false;
    const diff = daysUntilLocal(j.followUpDate);
    return diff !== null && diff <= 7;
  });

  const displayName = isGuest
    ? "Guest User"
    : settings.displayName?.trim() || settings.email?.split("@")[0] || "Account";

  const displaySubtitle = isGuest
    ? "Your data is saved on this device"
    : settings.careerTitle?.trim() || settings.email || "";

  const initials = isGuest
    ? "GU"
    : displayName
        .split(" ")
        .filter(Boolean)
        .map((p) => p[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);

  const toggleTheme = () => {
    updateSettings({ theme: settings.theme === "dark" ? "light" : "dark" });
  };

  return (
    <div className="flex min-h-screen w-full overflow-x-hidden">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:flex flex-col shrink-0 border-r border-[var(--paper-border)] bg-[var(--paper-surface)]/90 backdrop-blur-sm transition-all duration-200",
          collapsed ? "w-[74px]" : "w-[248px]"
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-[var(--paper-border)] px-4">
          <button
            type="button"
            onClick={() => onNavigate("dashboard")}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-sage)] text-white shadow-sm">
              <BookOpen className="h-4.5 w-4.5" />
            </div>
            {!collapsed && (
              <div className="overflow-hidden">
                <div className="text-sm font-bold tracking-tight text-[var(--ink-primary)]">
                  JobFitTracker
                </div>
                <div className="text-[11px] font-medium text-[var(--accent-brown)] leading-none">
                  career journal
                </div>
              </div>
            )}
          </button>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--paper-surface-muted)] hover:text-[var(--ink-primary)]"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            const badgeCount =
              item.id === "followups" && upcomingFollowUps.length > 0
                ? upcomingFollowUps.length
                : item.id === "applications" && jobs.length > 0
                ? jobs.length
                : null;

            return (
              <button
                key={item.id}
                type="button"
                data-tour={item.tourId}
                onClick={() => onNavigate(item.id)}
                title={collapsed ? item.label : undefined}
                className={cn(
                  "group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                  isActive
                    ? "bg-[var(--accent-sage-soft)] text-[var(--accent-sage)] shadow-[inset_0_0_0_1px_rgba(92,122,103,0.2)]"
                    : "text-[var(--ink-secondary)] hover:bg-[var(--paper-surface-muted)] hover:text-[var(--ink-primary)]"
                )}
              >
                <span className="flex items-center gap-3 overflow-hidden">
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0 transition-transform group-hover:scale-105",
                      isActive ? "text-[var(--accent-sage)]" : "text-[var(--ink-muted)]"
                    )}
                  />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </span>
                {!collapsed && badgeCount !== null && (
                  <span
                    className={cn(
                      "font-mono-num rounded-full px-2 py-0.5 text-[11px]",
                      isActive
                        ? "bg-[var(--accent-sage)] text-white"
                        : "bg-[var(--paper-surface-muted)] text-[var(--ink-muted)]"
                    )}
                  >
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {!collapsed && (
          <div className="border-t border-[var(--paper-border)] p-3.5">
            <div className="rounded-xl border border-[var(--paper-border)] bg-[var(--paper-surface-muted)]/70 p-3 text-xs text-[var(--ink-secondary)]">
              {isGuest ? (
                <>
                  <div className="font-medium text-[var(--ink-primary)]">
                    Guest Mode (Local)
                  </div>
                  <p className="mt-1 leading-relaxed text-[11px] text-[var(--ink-muted)]">
                    Saved only on this device. Clearing browser data may erase
                    records.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthModalMode("signup");
                      setAuthModalOpen(true);
                    }}
                    className="mt-2 w-full rounded-lg bg-[var(--accent-sage)] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:brightness-105"
                  >
                    Create Free Account
                  </button>
                </>
              ) : (
                <>
                  <div className="font-medium text-[var(--ink-primary)]">
                    Cloud Synced • RLS
                  </div>
                  <p className="mt-1 leading-relaxed text-[11px] text-[var(--ink-muted)]">
                    Your applications are privately synced to Supabase PostgreSQL.
                  </p>
                </>
              )}
            </div>
          </div>
        )}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/40"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 300 }}
              className="fixed inset-y-0 left-0 z-10 flex w-64 flex-col border-r border-[var(--paper-border)] bg-[var(--paper-surface)]"
            >
              <div className="flex h-16 items-center justify-between border-b border-[var(--paper-border)] px-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-sage)] text-white">
                    <BookOpen className="h-4 w-4" />
                  </div>
                  <span className="text-sm font-bold text-[var(--ink-primary)]">
                    JobFitTracker
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation"
                  className="rounded-lg p-1.5 text-[var(--ink-muted)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onNavigate(item.id);
                        setMobileOpen(false);
                      }}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium",
                        isActive
                          ? "bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]"
                          : "text-[var(--ink-secondary)]"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[var(--paper-border)] bg-[var(--paper-surface)]/85 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="rounded-lg p-2 text-[var(--ink-secondary)] hover:bg-[var(--paper-surface-muted)] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-base font-semibold text-[var(--ink-primary)] sm:text-lg">
                {PAGE_TITLES[activeSection]}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Global Search */}
            <div className="relative hidden md:block w-56 lg:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  if (
                    e.target.value.trim() &&
                    activeSection !== "applications" &&
                    activeSection !== "board"
                  ) {
                    onNavigate("applications");
                  }
                }}
                placeholder="Search company, role, skill..."
                aria-label="Search applications"
                className="w-full rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] py-1.5 pl-8 pr-3 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-sage)] focus:outline-none"
              />
            </div>

            {hasDemoData && (
              <button
                type="button"
                onClick={removeDemoData}
                title="Remove all demo data"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-[var(--accent-brown)]/30 bg-[var(--accent-brown-soft)] px-2.5 py-1.5 text-xs font-medium text-[var(--accent-brown)] transition hover:opacity-90"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear Demo</span>
              </button>
            )}

            {/* Quick Add Job */}
            <button
              type="button"
              data-tour="tour-add-job"
              onClick={onOpenAddJob}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-sage)] px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:brightness-105 active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Add Job</span>
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileOpen(false);
                }}
                aria-label="Follow-up notifications"
                className="relative rounded-xl border border-[var(--paper-border)] bg-[var(--paper-surface)] p-2 text-[var(--ink-secondary)] hover:bg-[var(--paper-surface-muted)]"
              >
                <Bell className="h-4 w-4" />
                {upcomingFollowUps.length > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[var(--accent-terracotta)] px-1 text-[10px] font-bold text-white">
                    {upcomingFollowUps.length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl p-3 paper-sheet z-50">
                  <div className="flex items-center justify-between border-b border-[var(--paper-border)] pb-2">
                    <span className="text-xs font-semibold text-[var(--ink-primary)]">
                      Upcoming & Overdue Follow-ups
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        onNavigate("followups");
                      }}
                      className="text-[11px] font-medium text-[var(--accent-sage)] hover:underline"
                    >
                      View all
                    </button>
                  </div>
                  <div className="mt-2 max-h-60 space-y-1.5 overflow-y-auto">
                    {upcomingFollowUps.length === 0 ? (
                      <p className="py-4 text-center text-xs text-[var(--ink-muted)]">
                        No pending follow-ups in the next 7 days.
                      </p>
                    ) : (
                      upcomingFollowUps.map((j) => {
                        const diff = daysUntilLocal(j.followUpDate) ?? 0;
                        return (
                          <button
                            key={j.id}
                            type="button"
                            onClick={() => {
                              setNotifOpen(false);
                              onSelectJobId(j.id);
                            }}
                            className="flex w-full items-center justify-between rounded-lg p-2 text-left text-xs hover:bg-[var(--paper-surface-muted)]"
                          >
                            <div className="min-w-0 pr-2">
                              <div className="truncate font-medium text-[var(--ink-primary)]">
                                {j.companyName}
                              </div>
                              <div className="truncate text-[11px] text-[var(--ink-muted)]">
                                {j.jobTitle}
                              </div>
                            </div>
                            <span
                              className={cn(
                                "shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-semibold",
                                diff < 0
                                  ? "bg-[var(--accent-terracotta-soft)] text-[var(--accent-terracotta)]"
                                  : "bg-[var(--accent-brown-soft)] text-[var(--accent-brown)]"
                              )}
                            >
                              {diff < 0
                                ? `${Math.abs(diff)}d overdue`
                                : diff === 0
                                ? "Today"
                                : `In ${diff}d`}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((o) => !o);
                  setNotifOpen(false);
                }}
                aria-label="Profile menu"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--paper-border-strong)] bg-[var(--accent-brown-soft)] text-xs font-bold text-[var(--accent-brown)]"
              >
                {initials || <User className="h-4 w-4" />}
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-2xl p-2 paper-sheet z-50">
                  <div className="border-b border-[var(--paper-border)] px-3 py-2">
                    <div className="truncate text-xs font-semibold text-[var(--ink-primary)]">
                      {displayName}
                    </div>
                    {displaySubtitle && (
                      <div className="truncate text-[11px] text-[var(--ink-muted)]">
                        {displaySubtitle}
                      </div>
                    )}
                  </div>
                  <div className="mt-1 space-y-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        toggleTheme();
                        setProfileOpen(false);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-[var(--ink-secondary)] hover:bg-[var(--paper-surface-muted)]"
                    >
                      {settings.theme === "dark" ? (
                        <Sun className="h-3.5 w-3.5" />
                      ) : (
                        <Moon className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {settings.theme === "dark"
                          ? "Switch to Cream Paper"
                          : "Switch to Dark Ink"}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onNavigate("settings");
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-[var(--ink-secondary)] hover:bg-[var(--paper-surface-muted)]"
                    >
                      <Settings className="h-3.5 w-3.5" />
                      <span>Profile & Settings</span>
                    </button>
                    {isGuest ? (
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          setAuthModalMode("signup");
                          setAuthModalOpen(true);
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[var(--accent-sage)] hover:bg-[var(--accent-sage-soft)]"
                      >
                        <LogIn className="h-3.5 w-3.5" />
                        <span>Create Account / Sign In</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          signOut();
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-soft)]"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        <span>Sign Out</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6">
          {children}
        </main>
      </div>

      <AuthModal
        open={authModalOpen}
        mode={authModalMode}
        onModeChange={setAuthModalMode}
        onClose={() => setAuthModalOpen(false)}
      />
    </div>
  );
}
