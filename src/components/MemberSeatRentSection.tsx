"use client";

import { useId, useMemo, useState } from "react";
import { Search, Users, RotateCcw, X, Home, AlertCircle } from "lucide-react";

export interface MonthlyMemberOption {
  id: string;
  name: string | null;
  email: string | null;
  role: string;
  customSeatRent?: number | null;
}

interface MemberSeatRentSectionProps {
  month: string;
  defaultSeatRent: number;
  sharedOverheadWithoutSeat: number;
  members: MonthlyMemberOption[];
  overrides: Record<string, string>;
  onChangeOverride: (userId: string, value: string) => void;
  onResetAll: () => void;
  onApplyMemberDefaults?: () => void;
  saveAsMemberDefault: boolean;
  onToggleSaveAsDefault: (checked: boolean) => void;
  isLoading?: boolean;
}

export default function MemberSeatRentSection({
  month,
  defaultSeatRent,
  sharedOverheadWithoutSeat,
  members,
  overrides,
  onChangeOverride,
  onResetAll,
  onApplyMemberDefaults,
  saveAsMemberDefault,
  onToggleSaveAsDefault,
  isLoading = false,
}: MemberSeatRentSectionProps) {
  const baseId = useId();
  const [searchQuery, setSearchQuery] = useState("");
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});

  const searchInputId = `${baseId}-member-seat-search`;
  const saveDefaultCheckboxId = `${baseId}-save-member-default`;

  const customCount = useMemo(
    () =>
      members.filter((m) => {
        const val = overrides[m.id];
        return val !== undefined && String(val).trim() !== "";
      }).length,
    [members, overrides]
  );

  const hasSavedDefaults = useMemo(
    () => members.some((m) => m.customSeatRent !== null && m.customSeatRent !== undefined),
    [members]
  );

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return members;
    return members.filter(
      (m) =>
        (m.name || "").toLowerCase().includes(q) ||
        (m.email || "").toLowerCase().includes(q) ||
        (m.role || "").toLowerCase().includes(q)
    );
  }, [members, searchQuery]);

  const validateOverride = (raw: string): string | null => {
    const trimmed = raw.trim();
    if (trimmed === "") return null;
    const num = Number(trimmed);
    if (!Number.isFinite(num) || num < 0) {
      return "Enter a valid non-negative amount (0 or higher).";
    }
    if (num > 1000000) {
      return "Amount cannot exceed ৳1,000,000.";
    }
    return null;
  };

  return (
    <section
      aria-labelledby={`${baseId}-heading`}
      className="bg-white/95 backdrop-blur-sm rounded-3xl md:rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
    >
      {/* Header */}
      <div className="p-4 sm:p-5 border-b border-gray-100 bg-gradient-to-r from-orange-50/60 via-white to-amber-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-orange-100 text-[#FF6B00] flex items-center justify-center shrink-0 shadow-2xs">
            <Users size={20} strokeWidth={2.4} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2
                id={`${baseId}-heading`}
                className="text-sm sm:text-base font-extrabold text-[#0B132B] leading-tight"
              >
                Member Seat Rent
              </h2>
              <span
                className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${
                  customCount > 0
                    ? "bg-orange-100 text-orange-800 border-orange-200"
                    : "bg-slate-100 text-slate-600 border-slate-200"
                }`}
              >
                {customCount > 0 ? `${customCount} Custom` : "All Mess Default"}
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-gray-500 font-medium mt-0.5">
              Set manual seat rent per member for {month}, or leave blank to use Default (৳{defaultSeatRent.toLocaleString()}).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {hasSavedDefaults && onApplyMemberDefaults && (
            <button
              type="button"
              onClick={onApplyMemberDefaults}
              className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-bold transition-colors cursor-pointer min-h-[36px]"
            >
              Load Member Defaults
            </button>
          )}
          {customCount > 0 && (
            <button
              type="button"
              onClick={onResetAll}
              className="px-3 py-1.5 rounded-xl bg-white hover:bg-orange-50 text-orange-700 border border-orange-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer min-h-[36px]"
            >
              <RotateCcw size={13} strokeWidth={2.4} aria-hidden="true" />
              <span>Use Default for All</span>
            </button>
          )}
        </div>
      </div>

      {/* Controls: Search & Save-as-Default Checkbox */}
      <div className="p-4 sm:px-5 sm:py-3.5 border-b border-gray-100 bg-gray-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <search className="relative flex-1 sm:max-w-xs">
          <label htmlFor={searchInputId} className="sr-only">
            Search members by name, email, or role
          </label>
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id={searchInputId}
            name="memberSeatSearch"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search member..."
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            className="w-full pl-9 pr-8 py-2 bg-white border border-gray-200 rounded-xl text-base sm:text-xs font-semibold text-slate-900 placeholder:text-slate-400 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear member search"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 rounded-lg cursor-pointer"
            >
              <X size={14} aria-hidden="true" />
            </button>
          )}
        </search>

        <div className="flex items-center gap-2">
          <input
            id={saveDefaultCheckboxId}
            name="saveAsMemberDefault"
            type="checkbox"
            checked={saveAsMemberDefault}
            onChange={(e) => onToggleSaveAsDefault(e.target.checked)}
            className="w-4 h-4 rounded border-gray-300 accent-[#FF6B00] cursor-pointer shrink-0"
          />
          <label
            htmlFor={saveDefaultCheckboxId}
            className="text-xs font-bold text-slate-700 cursor-pointer select-none"
          >
            Also save as members&apos; default for future months
          </label>
        </div>
      </div>

      {/* Member Rows */}
      <div className="p-4 sm:p-5 relative">
        {isLoading ? (
          <div className="py-8 text-center text-xs font-bold text-slate-400">
            Loading members...
          </div>
        ) : members.length === 0 ? (
          <div className="py-8 text-center text-xs font-bold text-slate-400">
            No active members found.
          </div>
        ) : filteredMembers.length === 0 ? (
          <div className="py-8 text-center text-xs font-bold text-slate-400">
            No members match &ldquo;{searchQuery}&rdquo;.
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-0.5">
            {filteredMembers.map((member) => {
              const rawValue = overrides[member.id] ?? "";
              const hasOverride = rawValue.trim() !== "";
              const validationError = touchedFields[member.id] ? validateOverride(rawValue) : null;
              const effectiveSeatRent = hasOverride
                ? Math.max(0, Number(rawValue) || 0)
                : defaultSeatRent;
              const memberTotalFixed = sharedOverheadWithoutSeat + effectiveSeatRent;
              const inputId = `${baseId}-rent-${member.id}`;
              const errorId = `${baseId}-err-${member.id}`;
              const hintId = `${baseId}-hint-${member.id}`;

              const initial = (member.name || "M").trim().charAt(0).toUpperCase();

              return (
                <div
                  key={member.id}
                  className={`rounded-2xl border p-3 sm:p-3.5 transition-all ${
                    validationError
                      ? "bg-rose-50/40 border-rose-300"
                      : hasOverride
                      ? "bg-orange-50/40 border-orange-200/80"
                      : "bg-slate-50/60 border-gray-100 hover:bg-gray-50/80"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    {/* Left: Member Identity */}
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-xl font-black text-xs flex items-center justify-center shrink-0 ${
                          hasOverride
                            ? "bg-orange-500 text-white shadow-2xs"
                            : "bg-[#FFEADB] text-[#EA580C]"
                        }`}
                      >
                        {initial}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <label
                            htmlFor={inputId}
                            className="text-xs sm:text-sm font-extrabold text-slate-900 truncate cursor-pointer"
                          >
                            {member.name || "Unnamed Member"}
                          </label>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-gray-200 text-slate-600 capitalize">
                            {member.role}
                          </span>
                          {hasOverride ? (
                            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 border border-orange-200">
                              Custom
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                              Default
                            </span>
                          )}
                        </div>
                        <p id={hintId} className="text-[11px] text-slate-500 font-medium mt-0.5 truncate">
                          Total fixed overhead: <strong className="text-slate-700">৳{memberTotalFixed.toLocaleString()}</strong>
                          {member.customSeatRent !== null && member.customSeatRent !== undefined && (
                            <span className="text-slate-400"> · Saved default: ৳{member.customSeatRent.toLocaleString()}</span>
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Right: Seat Rent Input + Reset Button */}
                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      <div className="relative w-36 sm:w-32">
                        <Home
                          size={14}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-orange-500 pointer-events-none"
                          aria-hidden="true"
                        />
                        <input
                          id={inputId}
                          name={`seatRent-${member.id}`}
                          type="number"
                          inputMode="decimal"
                          min="0"
                          max="1000000"
                          step="any"
                          value={rawValue}
                          onChange={(e) => {
                            onChangeOverride(member.id, e.target.value);
                          }}
                          onBlur={() =>
                            setTouchedFields((prev) => ({ ...prev, [member.id]: true }))
                          }
                          placeholder={`${defaultSeatRent}`}
                          aria-invalid={validationError ? "true" : "false"}
                          aria-describedby={validationError ? `${hintId} ${errorId}` : hintId}
                          className={`w-full pl-8 pr-7 py-2 rounded-xl border outline-none transition-all text-base sm:text-sm font-black text-right ${
                            validationError
                              ? "bg-white border-rose-400 text-rose-900 focus:ring-2 focus:ring-rose-500/20"
                              : hasOverride
                              ? "bg-white border-orange-300 text-slate-900 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
                              : "bg-white border-gray-200 text-slate-900 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
                          }`}
                        />
                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none">
                          ৳
                        </span>
                      </div>

                      {hasOverride && (
                        <button
                          type="button"
                          onClick={() => {
                            onChangeOverride(member.id, "");
                            setTouchedFields((prev) => ({ ...prev, [member.id]: false }));
                          }}
                          aria-label={`Reset ${member.name || "member"} seat rent to mess default`}
                          title="Reset to default"
                          className="w-9 h-9 rounded-xl bg-white border border-gray-200 hover:border-orange-300 hover:bg-orange-50 text-slate-500 hover:text-orange-600 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                        >
                          <X size={15} strokeWidth={2.5} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>

                  {validationError && (
                    <p
                      id={errorId}
                      className="mt-1.5 text-[11px] font-bold text-rose-600 flex items-center gap-1"
                    >
                      <AlertCircle size={13} aria-hidden="true" />
                      <span>{validationError}</span>
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
