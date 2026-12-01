"use client";

import React, { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { JobTrackerProvider, useJobTracker } from "@/hooks/useJobTracker";
import { AppShell } from "@/components/layout/AppShell";
import { DashboardView } from "@/components/dashboard/DashboardView";
import { ApplicationsView } from "@/components/jobs/ApplicationsView";
import { KanbanBoardView } from "@/components/kanban/KanbanBoardView";
import { FollowUpsView } from "@/components/calendar/FollowUpsView";
import { CalendarView } from "@/components/calendar/CalendarView";
import { AnalyticsView } from "@/components/analytics/AnalyticsView";
import { ResumeLibraryView } from "@/components/resumes/ResumeLibraryView";
import { FitAnalyzerView } from "@/components/jobs/FitAnalyzerView";
import { SettingsView } from "@/components/settings/SettingsView";
import { JobFormModal } from "@/components/jobs/JobFormModal";
import { JobDetailModal } from "@/components/jobs/JobDetailModal";
import { GuestMigrationModal } from "@/components/auth/GuestMigrationModal";
import type { JobApplication, NavSection } from "@/types";

const AntAssistant = dynamic(
  () =>
    import("@/components/assistant/AntAssistant").then((m) => m.AntAssistant),
  { ssr: false }
);

const TOUR_STORAGE_KEY = "jobfittracker_tour_completed";

const SECTION_TO_PATH: Record<NavSection, string> = {
  dashboard: "/dashboard",
  applications: "/applications",
  board: "/job-board",
  followups: "/follow-ups",
  calendar: "/calendar",
  analytics: "/analytics",
  resumes: "/resumes",
  "fit-analyzer": "/fit-analyzer",
  settings: "/settings",
};

function TrackerWorkspace({
  initialSection = "dashboard",
}: {
  initialSection?: NavSection;
}) {
  const { jobs, settings, isLoading, updateSettings } = useJobTracker();

  const [activeSection, setActiveSection] =
    useState<NavSection>(initialSection);
  const [searchQuery, setSearchQuery] = useState("");
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<JobApplication | null>(null);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [tourOpen, setTourOpen] = useState(false);

  const selectedJob = jobs.find((j) => j.id === selectedJobId) || null;

  const handleNavigate = useCallback((section: NavSection) => {
    setActiveSection(section);
    if (typeof window !== "undefined") {
      const targetPath = SECTION_TO_PATH[section];
      if (targetPath && window.location.pathname !== targetPath) {
        window.history.pushState(null, "", targetPath);
      }
    }
  }, []);

  useEffect(() => {
    if (isLoading) return;
    const params =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search)
        : null;
    const forceTour = params?.get("tour") === "1";
    const localDone =
      typeof window !== "undefined" &&
      window.localStorage.getItem(TOUR_STORAGE_KEY) === "true";

    if (forceTour || (settings.onboardingCompleted && !localDone)) {
      setTourOpen(true);
    }
  }, [isLoading, settings.onboardingCompleted]);

  const handleFinishTour = useCallback(async () => {
    setTourOpen(false);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(TOUR_STORAGE_KEY, "true");
    }
    if (!settings.onboardingCompleted) {
      await updateSettings({ onboardingCompleted: true });
    }
  }, [settings.onboardingCompleted, updateSettings]);

  const handleRestartTour = useCallback(() => {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(TOUR_STORAGE_KEY);
    }
    handleNavigate("dashboard");
    setTourOpen(true);
  }, [handleNavigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen notebook-bg p-4 sm:p-6">
        <div className="mx-auto max-w-6xl space-y-6 animate-pulse">
          <div className="h-14 rounded-xl paper-sheet" />
          <div className="h-24 rounded-2xl paper-sheet" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-24 rounded-2xl paper-sheet" />
            ))}
          </div>
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="h-64 rounded-2xl paper-sheet" />
            <div className="h-64 rounded-2xl paper-sheet" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <AppShell
        activeSection={activeSection}
        onNavigate={handleNavigate}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenAddJob={() => {
          setEditingJob(null);
          setAddModalOpen(true);
        }}
        onSelectJobId={(id) => setSelectedJobId(id)}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSection}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
          >
            {activeSection === "dashboard" && (
              <DashboardView
                onNavigate={handleNavigate}
                onOpenAddJob={() => {
                  setEditingJob(null);
                  setAddModalOpen(true);
                }}
                onSelectJobId={(id) => setSelectedJobId(id)}
              />
            )}

            {activeSection === "applications" && (
              <ApplicationsView
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onSelectJob={(job) => setSelectedJobId(job.id)}
                onEditJob={(job) => {
                  setEditingJob(job);
                  setAddModalOpen(true);
                }}
                onOpenAddJob={() => {
                  setEditingJob(null);
                  setAddModalOpen(true);
                }}
              />
            )}

            {activeSection === "board" && (
              <KanbanBoardView
                searchQuery={searchQuery}
                onSelectJob={(job) => setSelectedJobId(job.id)}
                onOpenAddJob={() => {
                  setEditingJob(null);
                  setAddModalOpen(true);
                }}
              />
            )}

            {activeSection === "followups" && (
              <FollowUpsView onSelectJob={(job) => setSelectedJobId(job.id)} />
            )}

            {activeSection === "calendar" && (
              <CalendarView onSelectJob={(job) => setSelectedJobId(job.id)} />
            )}

            {activeSection === "analytics" && <AnalyticsView />}

            {activeSection === "fit-analyzer" && <FitAnalyzerView />}

            {activeSection === "resumes" && <ResumeLibraryView />}

            {activeSection === "settings" && (
              <SettingsView onRestartTour={handleRestartTour} />
            )}
          </motion.div>
        </AnimatePresence>
      </AppShell>

      <JobFormModal
        open={addModalOpen}
        onClose={() => {
          setAddModalOpen(false);
          setEditingJob(null);
        }}
        editingJob={editingJob}
        onOpenResumeLibrary={() => handleNavigate("resumes")}
      />

      <JobDetailModal
        job={selectedJob}
        onClose={() => setSelectedJobId(null)}
        onEdit={(job) => {
          setEditingJob(job);
          setAddModalOpen(true);
        }}
      />

      <AntAssistant
        tutorialOpen={tourOpen}
        activeSection={activeSection}
        onFinishTutorial={handleFinishTour}
        onNavigate={handleNavigate}
      />

      <GuestMigrationModal />
    </>
  );
}

export function JobFitTrackerApp({
  initialSection = "dashboard",
}: {
  initialSection?: NavSection;
}) {
  return (
    <JobTrackerProvider>
      <TrackerWorkspace initialSection={initialSection} />
    </JobTrackerProvider>
  );
}
