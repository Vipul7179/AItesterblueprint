"use client";

import React from "react";
import {
  CheckCircle2,
  Download,
  Loader2,
  Monitor,
  Share,
  Smartphone,
  Zap,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { BrandLogo } from "@/components/ui/BrandLogo";
import type { PwaPlatform } from "@/components/pwa/PwaInstallContext";

interface InstallAppModalProps {
  open: boolean;
  onClose: () => void;
  platform: PwaPlatform;
  isInstalled: boolean;
  canPromptNatively: boolean;
  installing: boolean;
  onTriggerNativeInstall: () => Promise<void>;
}

export function InstallAppModal({
  open,
  onClose,
  platform,
  isInstalled,
  canPromptNatively,
  installing,
  onTriggerNativeInstall,
}: InstallAppModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Install JobFitTracker"
      subtitle="Add JobFitTracker to your device for faster access."
      maxWidthClass="max-w-md"
    >
      <div className="space-y-5">
        {/* Brand Header */}
        <div className="flex items-center justify-between rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] p-4">
          <BrandLogo size={38} subtitle="your career journal" />
          {isInstalled && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-sage-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent-sage)]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Installed</span>
            </span>
          )}
        </div>

        {/* Benefits */}
        <div className="grid grid-cols-3 gap-2.5 text-center">
          {[
            { icon: Zap, label: "Quicker Access" },
            { icon: Monitor, label: "Dedicated Window" },
            { icon: Smartphone, label: "Home Shortcut" },
          ].map((b) => {
            const Icon = b.icon;
            return (
              <div
                key={b.label}
                className="rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)]/70 p-3"
              >
                <Icon className="mx-auto h-4 w-4 text-[var(--accent-sage)]" />
                <div className="mt-1.5 text-[11px] font-semibold text-[var(--ink-primary)]">
                  {b.label}
                </div>
              </div>
            );
          })}
        </div>

        {/* Platform-specific Installation State */}
        {isInstalled ? (
          <div className="rounded-xl border border-[var(--accent-sage)]/30 bg-[var(--accent-sage-soft)]/50 p-4 text-xs text-[var(--ink-primary)]">
            <div className="font-semibold text-[var(--accent-sage)]">
              JobFitTracker is installed
            </div>
            <p className="mt-1 leading-relaxed text-[var(--ink-secondary)]">
              You are running JobFitTracker in standalone app mode, or it has
              already been added to your device.
            </p>
          </div>
        ) : platform === "ios" ? (
          <div className="rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink-primary)]">
              <Share className="h-4 w-4 text-[var(--accent-sage)]" />
              <span>Install on iPhone &amp; iPad (Safari)</span>
            </div>
            <ol className="space-y-1.5 text-xs text-[var(--ink-secondary)] list-decimal list-inside">
              <li>Open JobFitTracker in Safari.</li>
              <li>
                Tap the <span className="font-semibold text-[var(--ink-primary)]">Share</span> icon in the Safari toolbar.
              </li>
              <li>
                Select <span className="font-semibold text-[var(--ink-primary)]">Add to Home Screen</span>.
              </li>
              <li>
                Tap <span className="font-semibold text-[var(--ink-primary)]">Add</span> in the top-right corner.
              </li>
            </ol>
          </div>
        ) : canPromptNatively ? (
          <div className="space-y-3">
            <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
              Install JobFitTracker directly from your browser to launch it in a
              clean, standalone career-journal window.
            </p>
            <button
              type="button"
              disabled={installing}
              onClick={onTriggerNativeInstall}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-sage)] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:brightness-105 disabled:opacity-60"
            >
              {installing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              <span>{installing ? "Installing..." : "Install App"}</span>
            </button>
          </div>
        ) : platform === "android" ? (
          <div className="rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] p-4 space-y-2">
            <div className="text-xs font-semibold text-[var(--ink-primary)]">
              Install on Android
            </div>
            <ol className="space-y-1.5 text-xs text-[var(--ink-secondary)] list-decimal list-inside">
              <li>Open the browser menu (⋮) in the top-right corner.</li>
              <li>
                Tap <span className="font-semibold text-[var(--ink-primary)]">Install app</span> or{" "}
                <span className="font-semibold text-[var(--ink-primary)]">Add to Home screen</span>.
              </li>
              <li>Confirm to add JobFitTracker to your home screen.</li>
            </ol>
          </div>
        ) : (
          <div className="rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] p-4 space-y-2">
            <div className="text-xs font-semibold text-[var(--ink-primary)]">
              Install on Desktop (Chrome / Edge)
            </div>
            <ol className="space-y-1.5 text-xs text-[var(--ink-secondary)] list-decimal list-inside">
              <li>Open the browser menu (⋮ or ⋯).</li>
              <li>
                Select{" "}
                <span className="font-semibold text-[var(--ink-primary)]">
                  Install JobFitTracker
                </span>{" "}
                or{" "}
                <span className="font-semibold text-[var(--ink-primary)]">
                  Save and share → Install page as app
                </span>
                , depending on browser version.
              </li>
            </ol>
          </div>
        )}

        <div className="flex justify-end border-t border-[var(--paper-border)] pt-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[var(--paper-border-strong)] px-4 py-2 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--paper-surface-muted)]"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
}
