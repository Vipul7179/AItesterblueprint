"use client";

import { useEffect } from "react";

/**
 * Lightweight client-side deterrence against casual DevTools / View Source access.
 *
 * NOTE: These restrictions are deterrence only and do NOT provide actual security.
 * Real data protection and authorization are enforced by Supabase Row Level Security
 * (RLS), authenticated sessions, and server-side ownership checks.
 */
export function DevToolsDeterrence() {
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const hasPrimaryMod = e.ctrlKey || e.metaKey;

      // F12
      if (e.key === "F12") {
        e.preventDefault();
        return;
      }

      // DevTools: Ctrl+Shift+I/J/C (Windows/Linux) or Cmd+Option+I/J/C / Cmd+Shift+I/J/C (macOS)
      if (
        hasPrimaryMod &&
        (e.shiftKey || (e.metaKey && e.altKey)) &&
        (key === "i" || key === "j" || key === "c")
      ) {
        e.preventDefault();
        return;
      }

      // View Source: Ctrl+U / Cmd+U (also Cmd+Option+U on Safari/macOS)
      if (hasPrimaryMod && !e.shiftKey && key === "u") {
        e.preventDefault();
      }
    };

    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return null;
}
