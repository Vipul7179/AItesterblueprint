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
  Trash2,
  LogOut,
  LogIn,
  User,
  Download,
} from "lucide-react";
import type { NavSection } from "@/types";
import { useJobTracker } from "@/hooks/useJobTracker";
import { daysUntilLocal } from "@/lib/utils/date";
import { cn } from "@/lib/utils/cn";
import { AuthModal, type AuthModalMode } from "@/components/auth/AuthModal";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { usePwaInstall } from "@/components/pwa/PwaInstallContext";

interface AppShellProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenAddJob: () => void;
  onSelectJobId: (id: string) => void;
  children: React.ReactNode;
}

interface NavItem {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  tourId?: string;
}

const NAV_GROUPS: Array<{
  title: string;
  items: NavItem[];
}> = [
  {
    title: "WORKSPACE",
    items: [
      { id: "dashboard", label: "Overview", icon: LayoutDashboard, tourId: "tour-dashboard" },
      { id: "board", label: "Job Board", icon: Kanban, tourId: "tour-board" },
      { id: "applications", label: "Applications", icon: Briefcase },
      { id: "followups", label: "Follow-ups", icon: Bell, tourId: "tour-followups" },
    ],
  },
  {
    title: "CAREER TOOLS",
    items: [
      { id: "resumes", label: "Resume Library", icon: FileText, tourId: "tour-resumes" },
      { id: "calendar", label: "Interview Calendar", icon: CalendarDays },
      { id: "analytics", label: "Analytics", icon: BarChart3, tourId: "tour-analytics" },
    ],
  },
  {
    title: "PREFERENCES",
    items: [
      { id: "settings", label: "Settings", icon: Settings, tourId: "tour-settings" },
    ],
  },
];

const PAGE_TITLES: Record<NavSection, string> = {
  dashboard: "Overview",
  applications: "Applications",
  board: "Job Board",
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
  const { isInstalled, openInstallModal } = usePwaInstall();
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

  const renderSidebarNav = (isCompact: boolean, onAfterNavigate?: () => void) => (
    <nav
      className="flex-1 space-y-5 overflow-y-auto px-2.5 py-4"
      aria-label="Career Workspace navigation"
    >
      {NAV_GROUPS.map((group, groupIdx) => (
        <div key={group.title} className="space-y-1">
          {!isCompact ? (
            <div className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              {group.title}
            </div>
          ) : (
            groupIdx > 0 && (
              <div className="mx-2 my-2 border-t border-[var(--paper-border)]" />
            )
          )}

          {group.items.map((item) => {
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
                onClick={() => {
                  onNavigate(item.id);
                  onAfterNavigate?.();
                }}
                title={isCompact ? item.label : undefined}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "group relative flex w-full items-center rounded-xl py-2.5 text-[15px] lg:text-[16px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sage)]",
                  isCompact ? "justify-center px-2" : "justify-between px-3",
                  isActive
                    ? "bg-[var(--accent-sage-soft)] text-[var(--accent-sage)] font-semibold"
                    : "text-[var(--ink-secondary)] hover:bg-[var(--paper-surface-muted)]/80 hover:text-[var(--ink-primary)]"
                )}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-[var(--accent-sage)]"
                  />
                )}

                <span
                  className={cn(
                    "flex items-center overflow-hidden",
                    isCompact ? "justify-center" : "gap-3"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-[18px] w-[18px] shrink-0 transition-colors",
                      isActive
                        ? "text-[var(--accent-sage)]"
                        : "text-[var(--ink-muted)] group-hover:text-[var(--ink-primary)]"
                    )}
                  />
                  {!isCompact && <span className="truncate">{item.label}</span>}
                </span>

                {!isCompact && badgeCount !== null && (
                  <span
                    className={cn(
                      "font-mono-num ml-2 shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold",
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
        </div>
      ))}
    </nav>
  );

  const renderProfileFooter = (isCompact: boolean, onAfterAction?: () => void) => (
    <div className="shrink-0 border-t border-[var(--paper-border)] bg-[var(--paper-surface)]/80 p-3">
      {isCompact ? (
        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onNavigate("settings");
              onAfterAction?.();
            }}
            title={`${displayName} — Settings`}
            aria-label={`${displayName} — Open settings`}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--paper-border-strong)] bg-[var(--accent-sage-soft)] text-xs font-semibold text-[var(--accent-sage)] transition hover:brightness-95"
          >
            {initials}
          </button>
          {isGuest ? (
            <button
              type="button"
              onClick={() => {
                setAuthModalMode("signup");
                setAuthModalOpen(true);
                onAfterAction?.();
              }}
              title="Sign In / Create Account"
              aria-label="Sign In or Create Account"
              className="rounded-lg p-1.5 text-[var(--accent-sage)] hover:bg-[var(--accent-sage-soft)]"
            >
              <LogIn className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                onAfterAction?.();
                signOut();
              }}
              title="Sign Out"
              aria-label="Sign Out"
              className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--accent-terracotta-soft)] hover:text-[var(--accent-terracotta)]"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-2.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--paper-border-strong)] bg-[var(--accent-sage-soft)] text-xs font-semibold text-[var(--accent-sage)]">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-semibold text-[var(--ink-primary)]">
                {displayName}
              </div>
              <div className="truncate text-[11px] text-[var(--ink-muted)]">
                {displaySubtitle}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {isGuest ? (
              <button
                type="button"
                onClick={() => {
                  setAuthModalMode("signup");
                  setAuthModalOpen(true);
                  onAfterAction?.();
                }}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[var(--accent-sage)] px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:brightness-105"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Sign In / Save</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onAfterAction?.();
                  signOut();
                }}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[var(--paper-border)] bg-[var(--paper-bg)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--ink-secondary)] transition hover:border-[var(--accent-terracotta)]/40 hover:bg-[var(--accent-terracotta-soft)] hover:text-[var(--accent-terracotta)]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                onNavigate("settings");
                onAfterAction?.();
              }}
              aria-label="Open Settings"
              title="Settings"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[var(--paper-border)] bg-[var(--paper-bg)] text-[var(--ink-secondary)] transition hover:bg-[var(--paper-surface-muted)] hover:text-[var(--ink-primary)]"
            >
              <Settings className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex min-h-screen w-full overflow-x-clip">
      {/* Desktop (collapsible 260px <-> 76px) & Tablet (compact 76px) Sidebar */}
      <aside
        className={cn(
          "hidden md:flex md:sticky md:top-0 md:h-screen flex-col shrink-0 border-r border-[var(--paper-border)] bg-[var(--paper-surface)] transition-[width] duration-200 ease-out",
          "md:w-[76px]",
          collapsed ? "lg:w-[76px]" : "lg:w-[260px]"
        )}
      >
        <div
          className={cn(
            "flex h-16 shrink-0 items-center border-b border-[var(--paper-border)] px-3.5",
            collapsed ? "lg:justify-center md:justify-center" : "md:justify-center lg:justify-between"
          )}
        >
          <button
            type="button"
            onClick={() => onNavigate("dashboard")}
            className="flex items-center text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sage)] rounded-lg"
            title="JobFitTracker Overview"
          >
            <span className="hidden lg:inline-flex">
              <BrandLogo
                size={32}
                subtitle={collapsed ? undefined : "career journal"}
                showWordmark={!collapsed}
              />
            </span>
            <span className="inline-flex lg:hidden">
              <BrandLogo size={32} showWordmark={false} />
            </span>
          </button>

          {!collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="hidden lg:inline-flex rounded-lg p-1.5 text-[var(--ink-muted)] transition hover:bg-[var(--paper-surface-muted)] hover:text-[var(--ink-primary)]"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>

        {collapsed && (
          <div className="hidden lg:flex justify-center border-b border-[var(--paper-border)] py-2">
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="rounded-lg p-1.5 text-[var(--ink-muted)] transition hover:bg-[var(--paper-surface-muted)] hover:text-[var(--ink-primary)]"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Tablet compact rail (<lg) */}
        <div className="flex flex-1 flex-col min-h-0 lg:hidden">
          {renderSidebarNav(true)}
          {renderProfileFooter(true)}
        </div>

        {/* Desktop collapsible sidebar (lg+) */}
        <div className="hidden lg:flex lg:flex-1 lg:flex-col lg:min-h-0">
          {renderSidebarNav(collapsed)}
          {renderProfileFooter(collapsed)}
        </div>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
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
              className="fixed inset-y-0 left-0 z-10 flex w-[260px] flex-col border-r border-[var(--paper-border)] bg-[var(--paper-surface)]"
            >
              <div className="flex h-16 shrink-0 items-center justify-between border-b border-[var(--paper-border)] px-4">
                <BrandLogo size={32} subtitle="career journal" />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation"
                  className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--paper-surface-muted)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {renderSidebarNav(false, () => setMobileOpen(false))}
              {!isInstalled && (
                <div className="px-3 pb-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      openInstallModal();
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--paper-border-strong)] bg-[var(--paper-bg)] px-3 py-2.5 text-xs font-semibold text-[var(--ink-primary)] transition hover:bg-[var(--paper-surface-muted)]"
                  >
                    <Download className="h-3.5 w-3.5 text-[var(--accent-sage)]" />
                    <span>Install App</span>
                  </button>
                </div>
              )}
              {renderProfileFooter(false, () => setMobileOpen(false))}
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
              className="rounded-lg p-2 text-[var(--ink-secondary)] hover:bg-[var(--paper-surface-muted)] md:hidden"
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

            {/* Install App (Desktop Header) */}
            {!isInstalled && (
              <button
                type="button"
                onClick={openInstallModal}
                title="Install JobFitTracker App"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-[var(--paper-border-strong)] bg-[var(--paper-surface)] px-3 py-2 text-xs font-semibold text-[var(--ink-primary)] transition hover:bg-[var(--paper-surface-muted)]"
              >
                <Download className="h-3.5 w-3.5 text-[var(--accent-sage)]" />
                <span>Install App</span>
              </button>
            )}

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
