"use client";

import { useState } from "react";
import { useSWRConfig } from "swr";
import { IconRefresh, IconCheck, IconAlertTriangle } from "@tabler/icons-react";
import ConfirmModal from "@/components/ConfirmModal";

interface MessFundResetActionProps {
  mealFund: number;
  messFund: number;
  fundResetAt?: string | null;
  variant?: "compact" | "card";
  onSuccess?: (message: string) => void;
  onError?: (message: string) => void;
}

/**
 * Admin control to reset live Meal Fund and Mess Fund balances to Tk 0
 * via baseline offset while keeping historical monthly reports intact.
 */
export function MessFundResetAction({
  mealFund,
  messFund,
  fundResetAt,
  variant = "compact",
  onSuccess,
  onError,
}: MessFundResetActionProps) {
  const { mutate } = useSWRConfig();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  const hasNonZeroFunds = mealFund !== 0 || messFund !== 0;

  const formattedResetDate = fundResetAt
    ? new Date(fundResetAt).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : null;

  const handleConfirmReset = async () => {
    setIsResetting(true);
    try {
      const res = await fetch("/api/admin/funds/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target: "both" }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        onError?.(data.error || "Failed to reset Meal Fund and Mess Fund.");
        return;
      }

      // Revalidate all dashboard SWR caches immediately
      await mutate(
        (key) =>
          typeof key === "string" &&
          (key.startsWith("/api/admin/") ||
            key.startsWith("/api/manager/") ||
            key.startsWith("/api/members/")),
        undefined,
        { revalidate: true }
      );

      setIsConfirmOpen(false);
      onSuccess?.(data.message || "Meal Fund and Mess Fund reset to Tk 0.");
    } catch (error) {
      console.error("Fund reset error:", error);
      onError?.("Network error while resetting funds.");
    } finally {
      setIsResetting(false);
    }
  };

  const confirmModal = (
    <ConfirmModal
      isOpen={isConfirmOpen}
      onClose={() => {
        if (!isResetting) setIsConfirmOpen(false);
      }}
      onConfirm={handleConfirmReset}
      type="danger"
      title="Reset Meal Fund & Mess Fund to Tk 0?"
      message={
        <span>
          Current <strong>Meal Fund (Tk {mealFund.toLocaleString()})</strong> and{" "}
          <strong>Mess Fund (Tk {messFund.toLocaleString()})</strong> will both be
          reset to <strong>Tk 0</strong>. Past monthly PDF/Excel reports and
          transaction history will stay safe.
        </span>
      }
      confirmText="Reset to Tk 0"
      isLoading={isResetting}
    />
  );

  if (variant === "compact") {
    return (
      <>
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl border border-gray-200/80 shadow-2xs px-3.5 py-2.5 sm:px-4 sm:py-3 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                hasNonZeroFunds ? "bg-amber-500" : "bg-emerald-500"
              }`}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-gray-800 truncate">
                {hasNonZeroFunds
                  ? "Reset active Meal Fund & Mess Fund to zero"
                  : "Meal Fund & Mess Fund are at Tk 0"}
              </p>
              {formattedResetDate && (
                <p className="text-[10px] font-semibold text-gray-400 truncate">
                  Last reset: {formattedResetDate}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={!hasNonZeroFunds || isResetting}
            onClick={() => setIsConfirmOpen(true)}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all shrink-0 ${
              hasNonZeroFunds
                ? "bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 cursor-pointer active:scale-95"
                : "bg-emerald-50 text-emerald-700 border border-emerald-200/70 cursor-default"
            }`}
          >
            {hasNonZeroFunds ? (
              <>
                <IconRefresh size={14} stroke={2.4} aria-hidden="true" />
                <span>Reset Funds to ৳0</span>
              </>
            ) : (
              <>
                <IconCheck size={14} stroke={2.5} aria-hidden="true" />
                <span>Reset Done (৳0)</span>
              </>
            )}
          </button>
        </div>
        {confirmModal}
      </>
    );
  }

  return (
    <>
      <div className="bg-gradient-to-br from-white via-rose-50/20 to-amber-50/20 rounded-3xl border border-rose-100/80 shadow-sm p-6 sm:p-8">
        <div className="flex items-start gap-3.5 mb-5">
          <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
            <IconAlertTriangle className="w-5 h-5" stroke={2.2} />
          </div>
          <div>
            <h2 className="text-lg font-black text-gray-900">Mess Fund Reset</h2>
            <p className="text-xs font-medium text-gray-500 mt-0.5 leading-relaxed">
              Reset live Meal Fund and Mess Fund reserves back to Tk 0 before starting
              a fresh cycle, without deleting past monthly reports.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-5">
          <div className="bg-white rounded-2xl border border-emerald-100 p-3.5 shadow-2xs">
            <p className="text-[11px] font-bold text-gray-500">Current Meal Fund</p>
            <p className="text-lg font-black text-emerald-700 mt-0.5">
              Tk {mealFund.toLocaleString()}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-purple-100 p-3.5 shadow-2xs">
            <p className="text-[11px] font-bold text-gray-500">Current Mess Fund</p>
            <p className="text-lg font-black text-purple-700 mt-0.5">
              Tk {messFund.toLocaleString()}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <p className="text-xs font-semibold text-gray-500">
            {formattedResetDate
              ? `Last reset on ${formattedResetDate}`
              : "Funds have not been reset yet."}
          </p>
          <button
            type="button"
            disabled={!hasNonZeroFunds || isResetting}
            onClick={() => setIsConfirmOpen(true)}
            className={`min-h-[44px] px-5 py-2.5 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-2 transition-all shrink-0 ${
              hasNonZeroFunds
                ? "bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-500/20 cursor-pointer active:scale-95"
                : "bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default"
            }`}
          >
            {hasNonZeroFunds ? (
              <>
                <IconRefresh size={16} stroke={2.4} aria-hidden="true" />
                <span>Reset Meal &amp; Mess Fund to Tk 0</span>
              </>
            ) : (
              <>
                <IconCheck size={16} stroke={2.5} aria-hidden="true" />
                <span>Both Funds Already at Tk 0</span>
              </>
            )}
          </button>
        </div>
      </div>
      {confirmModal}
    </>
  );
}
