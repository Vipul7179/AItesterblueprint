"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { toast } from "sonner";
import { InstallAppModal } from "@/components/pwa/InstallAppModal";

export type PwaPlatform = "ios" | "android" | "desktop";

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

interface PwaInstallContextValue {
  platform: PwaPlatform;
  isInstalled: boolean;
  canPromptNatively: boolean;
  installing: boolean;
  modalOpen: boolean;
  openInstallModal: () => void;
  closeInstallModal: () => void;
  triggerNativeInstall: () => Promise<void>;
}

const PwaInstallContext = createContext<PwaInstallContextValue | null>(null);

function detectPlatform(): PwaPlatform {
  if (typeof navigator === "undefined") return "desktop";
  const ua = navigator.userAgent || "";
  const isIOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (isIOS) return "ios";
  if (/Android/i.test(ua)) return "android";
  return "desktop";
}

function checkIsStandalone(): boolean {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    nav.standalone === true
  );
}

export function PwaInstallProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [platform, setPlatform] = useState<PwaPlatform>("desktop");
  const [isInstalled, setIsInstalled] = useState(false);
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [installing, setInstalling] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    setPlatform(detectPlatform());
    setIsInstalled(checkIsStandalone());

    const win = window as Window & {
      __pwaDeferredPrompt?: BeforeInstallPromptEvent | null;
    };
    if (win.__pwaDeferredPrompt) {
      setDeferredPrompt(win.__pwaDeferredPrompt);
    }

    // Register Service Worker once without duplicate registrations
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .getRegistration("/")
        .then((existing) => {
          if (existing) {
            existing.update().catch(() => {});
            return existing;
          }
          return navigator.serviceWorker.register("/sw.js", { scope: "/" });
        })
        .catch(() => {
          // Non-fatal if SW registration is blocked
        });
    }

    const media = window.matchMedia("(display-mode: standalone)");
    const onDisplayChange = (e: MediaQueryListEvent) => {
      if (e.matches) setIsInstalled(true);
    };
    media.addEventListener("change", onDisplayChange);

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      const promptEvent = e as BeforeInstallPromptEvent;
      win.__pwaDeferredPrompt = promptEvent;
      setDeferredPrompt(promptEvent);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);

    const onAppInstalled = () => {
      win.__pwaDeferredPrompt = null;
      setIsInstalled(true);
      setDeferredPrompt(null);
      setModalOpen(false);
      toast.success("JobFitTracker installed on your device.");
    };
    window.addEventListener("appinstalled", onAppInstalled);

    return () => {
      media.removeEventListener("change", onDisplayChange);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  const openInstallModal = useCallback(() => setModalOpen(true), []);
  const closeInstallModal = useCallback(() => setModalOpen(false), []);

  const triggerNativeInstall = useCallback(async () => {
    if (!deferredPrompt || installing) return;
    setInstalling(true);
    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        (
          window as Window & {
            __pwaDeferredPrompt?: BeforeInstallPromptEvent | null;
          }
        ).__pwaDeferredPrompt = null;
        setIsInstalled(true);
        setDeferredPrompt(null);
        setModalOpen(false);
        toast.success("JobFitTracker installed.");
      } else {
        (
          window as Window & {
            __pwaDeferredPrompt?: BeforeInstallPromptEvent | null;
          }
        ).__pwaDeferredPrompt = null;
        setDeferredPrompt(null);
        toast.info("Installation dismissed. You can install anytime from Settings.");
      }
    } catch {
      toast.error("Unable to open the browser install prompt.");
    } finally {
      setInstalling(false);
    }
  }, [deferredPrompt, installing]);

  return (
    <PwaInstallContext.Provider
      value={{
        platform,
        isInstalled,
        canPromptNatively: Boolean(deferredPrompt),
        installing,
        modalOpen,
        openInstallModal,
        closeInstallModal,
        triggerNativeInstall,
      }}
    >
      {children}
      <InstallAppModal
        open={modalOpen}
        onClose={closeInstallModal}
        platform={platform}
        isInstalled={isInstalled}
        canPromptNatively={Boolean(deferredPrompt)}
        installing={installing}
        onTriggerNativeInstall={triggerNativeInstall}
      />
    </PwaInstallContext.Provider>
  );
}

export function usePwaInstall() {
  const ctx = useContext(PwaInstallContext);
  if (!ctx) {
    return {
      platform: "desktop" as PwaPlatform,
      isInstalled: false,
      canPromptNatively: false,
      installing: false,
      modalOpen: false,
      openInstallModal: () => {},
      closeInstallModal: () => {},
      triggerNativeInstall: async () => {},
    };
  }
  return ctx;
}
