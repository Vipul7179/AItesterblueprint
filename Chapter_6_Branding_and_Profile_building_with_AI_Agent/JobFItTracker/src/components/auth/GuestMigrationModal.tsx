"use client";

import React, { useState } from "react";
import { AlertCircle, ArrowRight, Database, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/ui/Modal";
import { useJobTracker } from "@/hooks/useJobTracker";

export function GuestMigrationModal() {
  const {
    pendingGuestMigration,
    importGuestDataToAccount,
    skipGuestMigration,
  } = useJobTracker();
  const [importing, setImporting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!pendingGuestMigration) return null;

  const handleImport = async () => {
    if (importing) return;
    setErrorMsg(null);
    setImporting(true);
    try {
      await importGuestDataToAccount();
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Migration failed. Your local guest data is still safe on this device.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setImporting(false);
    }
  };

  return (
    <Modal
      open={Boolean(pendingGuestMigration)}
      onClose={skipGuestMigration}
      title="Import Local Guest Data?"
      subtitle="We found job applications saved locally on this device."
      maxWidthClass="max-w-md"
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] p-3.5 text-xs text-[var(--ink-secondary)]">
          <Database className="h-4 w-4 shrink-0 text-[var(--accent-sage)] mt-0.5" />
          <div>
            <p className="font-medium text-[var(--ink-primary)]">
              {pendingGuestMigration.jobsCount} application(s)
              {pendingGuestMigration.customColumnsCount > 0
                ? ` and ${pendingGuestMigration.customColumnsCount} custom column(s)`
                : ""}{" "}
              found in Guest Mode.
            </p>
            <p className="mt-1 leading-relaxed">
              You can import these records into your account without overwriting
              existing cloud data, or keep your existing account data as-is.
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="flex items-start gap-2 rounded-xl border border-[var(--accent-terracotta)]/30 bg-[var(--accent-terracotta-soft)] p-3 text-xs text-[var(--accent-terracotta)]">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="flex flex-col gap-2.5 pt-1">
          <button
            type="button"
            disabled={importing}
            onClick={handleImport}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-sage)] px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:brightness-105 disabled:opacity-60"
          >
            {importing ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Importing Guest Data...</span>
              </>
            ) : (
              <>
                <span>Import Guest Data</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </>
            )}
          </button>

          <button
            type="button"
            disabled={importing}
            onClick={skipGuestMigration}
            className="w-full rounded-xl border border-[var(--paper-border-strong)] bg-[var(--paper-surface)] px-4 py-2.5 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--paper-surface-muted)] disabled:opacity-60"
          >
            Start with Existing Account Data
          </button>
        </div>
      </div>
    </Modal>
  );
}
