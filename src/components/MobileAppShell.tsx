"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { IconDownload, IconWifi, IconWifiOff, IconX } from "@tabler/icons-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

type NavigatorWithInstall = Navigator & {
  install?: () => Promise<void>;
  standalone?: boolean;
};

const INSTALL_DISMISS_KEY = "ourmess_pwa_install_dismissed_until";
const DISMISS_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

function isRunningStandalone(): boolean {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as NavigatorWithInstall;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    nav.standalone === true ||
    document.referrer.startsWith("android-app://")
  );
}

/**
 * Registers the PWA service worker, tracks offline/online connectivity transitions,
 * and presents an install prompt only when the browser exposes a native install mechanism.
 */
export function MobileAppShell() {
  const [isOnline, setIsOnline] = useState(true);
  const [showReconnected, setShowReconnected] = useState(false);
  const [canInstall, setCanInstall] = useState(false);
  const [supportsWebInstall, setSupportsWebInstall] = useState(false);
  const [isInstalling, setIsInstalling] = useState(false);
  const [installStatus, setInstallStatus] = useState("");
  const [isDismissed, setIsDismissed] = useState(true);

  const deferredPromptRef = useRef<BeforeInstallPromptEvent | null>(null);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Sync initial network state without SSR mismatch.
    setIsOnline(window.navigator.onLine);

    const handleOnline = () => {
      setIsOnline(true);
      setShowReconnected(true);
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = setTimeout(() => setShowReconnected(false), 2600);
    };
    const handleOffline = () => {
      setIsOnline(false);
      setShowReconnected(false);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // Register service worker in production builds; clean up any stale dev SW.
    if ("serviceWorker" in navigator) {
      if (process.env.NODE_ENV === "production") {
        navigator.serviceWorker
          .register("/sw.js", { scope: "/", updateViaCache: "none" })
          .catch((error) => {
            console.error("Service worker registration failed:", error);
          });
      } else {
        navigator.serviceWorker
          .getRegistrations()
          .then((registrations) => {
            for (const reg of registrations) {
              reg.unregister();
            }
          })
          .catch(() => {});
      }
    }

    // Never prompt to install when already inside standalone PWA or Android TWA APK.
    if (isRunningStandalone()) {
      return () => {
        window.removeEventListener("online", handleOnline);
        window.removeEventListener("offline", handleOffline);
        if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
      };
    }

    let dismissed = false;
    try {
      const rawUntil = localStorage.getItem(INSTALL_DISMISS_KEY);
      if (rawUntil && Number(rawUntil) > Date.now()) {
        dismissed = true;
      }
    } catch {
      dismissed = false;
    }
    setIsDismissed(dismissed);

    const hasNativeWebInstall =
      typeof (Navigator.prototype as NavigatorWithInstall).install === "function";
    if (hasNativeWebInstall) {
      setSupportsWebInstall(true);
      setCanInstall(true);
    }

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      deferredPromptRef.current = event as BeforeInstallPromptEvent;
      if (!hasNativeWebInstall) {
        setCanInstall(true);
      }
    };

    const handleAppInstalled = () => {
      deferredPromptRef.current = null;
      setCanInstall(false);
      setInstallStatus("");
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
    };
  }, []);

  const handleDismiss = () => {
    setIsDismissed(true);
    setInstallStatus("");
    try {
      localStorage.setItem(
        INSTALL_DISMISS_KEY,
        String(Date.now() + DISMISS_DURATION_MS)
      );
    } catch {
      // Ignore storage errors in private browsing mode.
    }
  };

  const handleInstallClick = async () => {
    if (isInstalling) return;
    setIsInstalling(true);
    setInstallStatus("");

    try {
      const nav = window.navigator as NavigatorWithInstall;
      if (supportsWebInstall && typeof nav.install === "function") {
        // Call synchronously inside click handler to keep transient user activation.
        await nav.install();
        setInstallStatus("OurMess app installed or opened.");
        setCanInstall(false);
      } else if (deferredPromptRef.current) {
        // Discard single-use prompt reference before awaiting userChoice.
        const promptEvent = deferredPromptRef.current;
        deferredPromptRef.current = null;
        await promptEvent.prompt();
        const { outcome } = await promptEvent.userChoice;
        if (outcome === "accepted") {
          setInstallStatus("Installing OurMess app...");
          setCanInstall(false);
        } else {
          setInstallStatus("Installation canceled.");
          if (!deferredPromptRef.current) {
            setCanInstall(false);
          }
        }
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        setInstallStatus("Installation was canceled.");
      } else {
        setInstallStatus("Installation could not start.");
        console.error("PWA install error:", error);
      }
    } finally {
      setIsInstalling(false);
    }
  };

  return (
    <>
      {/* Offline / Reconnected Status Pill */}
      {(!isOnline || showReconnected) && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-[max(0.75rem,env(safe-area-inset-top))] left-1/2 -translate-x-1/2 z-[70] pointer-events-none px-3 w-full max-w-xs flex justify-center"
        >
          <div
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-bold shadow-lg border backdrop-blur-md transition-all ${
              !isOnline
                ? "bg-gray-900/95 text-white border-gray-700"
                : "bg-emerald-600/95 text-white border-emerald-500"
            }`}
          >
            {!isOnline ? (
              <>
                <IconWifiOff size={15} stroke={2.2} aria-hidden="true" />
                <span>Offline mode — limited sync</span>
              </>
            ) : (
              <>
                <IconWifi size={15} stroke={2.2} aria-hidden="true" />
                <span>Back online</span>
              </>
            )}
          </div>
        </div>
      )}

      {/* Progressive Install Prompt Banner (only visible when supported & not installed) */}
      {canInstall && !isDismissed && (
        <aside
          aria-label="Install OurMess mobile application"
          className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom,0px))] md:bottom-5 left-3 right-3 md:left-auto md:right-5 md:w-[360px] z-[60]"
        >
          <div className="bg-white/95 backdrop-blur-xl rounded-2xl border border-orange-200 shadow-[0_14px_38px_rgba(0,0,0,0.14)] p-3.5 flex items-center gap-3">
            <Image
              src="/logo.png"
              alt="OurMess app icon"
              width={44}
              height={44}
              className="w-11 h-11 rounded-xl shrink-0 border border-orange-100 bg-[#FFFBF5] object-contain p-0.5"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-extrabold text-gray-900 leading-tight">
                Install OurMess App
              </p>
              <p className="text-[11px] font-medium text-gray-500 mt-0.5 leading-snug">
                Full-screen mobile experience &amp; faster launch
              </p>
              {installStatus && (
                <p role="status" className="text-[11px] font-semibold text-[#FF6B00] mt-1">
                  {installStatus}
                </p>
              )}
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleInstallClick}
                aria-disabled={isInstalling ? "true" : undefined}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FF6B00] hover:bg-[#E55E00] text-white text-xs font-extrabold shadow-sm shadow-orange-500/25 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <IconDownload size={15} stroke={2.4} aria-hidden="true" />
                <span>{isInstalling ? "Installing..." : "Install"}</span>
              </button>
              <button
                type="button"
                onClick={handleDismiss}
                aria-label="Dismiss install prompt"
                className="w-11 h-11 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 inline-flex items-center justify-center cursor-pointer transition-colors"
              >
                <IconX size={18} stroke={2.2} aria-hidden="true" />
              </button>
            </div>
          </div>
        </aside>
      )}
    </>
  );
}
