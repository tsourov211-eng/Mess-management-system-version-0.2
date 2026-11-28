"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { IconRefresh, IconWifiOff, IconHome } from "@tabler/icons-react";

/**
 * Branded offline fallback rendered by the service worker when a top-level
 * navigation happens without an active internet connection.
 */
export default function OfflinePage() {
  const [isRetrying, setIsRetrying] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      window.location.reload();
    };
    window.addEventListener("online", handleOnline);
    return () => window.removeEventListener("online", handleOnline);
  }, []);

  const handleRetry = () => {
    setIsRetrying(true);
    window.location.reload();
  };

  return (
    <main className="min-h-[100dvh] bg-[#FFFBF5] flex items-center justify-center p-5 safe-area-y safe-area-x">
      <div className="w-full max-w-md bg-white rounded-3xl border border-orange-100 shadow-[0_12px_40px_rgba(255,107,0,0.08)] p-7 sm:p-8 text-center">
        <div className="mx-auto mb-5 w-20 h-20 rounded-2xl bg-orange-50 border border-orange-100 flex items-center justify-center relative">
          <Image
            src="/logo.png"
            alt="OurMess logo"
            width={56}
            height={56}
            className="w-14 h-14 object-contain"
            priority
          />
          <span
            aria-hidden="true"
            className="absolute -bottom-1.5 -right-1.5 w-8 h-8 rounded-full bg-[#FF6B00] text-white flex items-center justify-center border-2 border-white shadow-sm"
          >
            <IconWifiOff size={16} stroke={2.2} />
          </span>
        </div>

        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
          You&apos;re Offline
        </h1>
        <p className="mt-2.5 text-sm text-gray-600 leading-relaxed">
          No internet connection detected. Reconnect to Wi-Fi or mobile data to
          sync your latest meals, bazaar expenses, and mess balance.
        </p>

        <div className="mt-7 flex flex-col gap-3">
          <button
            type="button"
            onClick={handleRetry}
            aria-disabled={isRetrying ? "true" : undefined}
            className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#FF6B00] hover:bg-[#E55E00] active:scale-[0.99] text-white text-sm font-bold shadow-md shadow-orange-500/20 transition-all cursor-pointer"
          >
            <IconRefresh
              size={18}
              stroke={2.2}
              aria-hidden="true"
              className={isRetrying ? "animate-spin" : ""}
            />
            <span>{isRetrying ? "Reconnecting..." : "Try Again"}</span>
          </button>

          <Link
            href="/"
            className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gray-50 hover:bg-gray-100 text-gray-700 text-sm font-bold border border-gray-200 transition-colors"
          >
            <IconHome size={18} stroke={2} aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
