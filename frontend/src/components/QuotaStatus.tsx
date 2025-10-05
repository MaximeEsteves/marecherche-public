// src/components/QuotaStatus.tsx
import { useEffect, useState, useRef } from "react";
import { getProfile, subscribeQuotaRefresh } from "../lib/api"; 

type Props = {
  limit?: number; // par défaut 7
  enablePolling?: boolean; // désactive par défaut
  pollInterval?: number; // ms
  remainingOverride?: number | null;
  nextResetAtOverride?: string | null;
  className?: string;
};

function formatDurationHuman(ms: number) {
  if (ms <= 0) return "0s";

  const totalSec = Math.floor(ms / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;

  const parts: string[] = [];
  if (days > 0) parts.push(`${days}j`);
  if (hours > 0) parts.push(`${String(hours).padStart(2, "0")}h`);
  if (mins > 0 && days === 0) parts.push(`${String(mins).padStart(2, "0")}m`); 
  if (days === 0 && hours === 0) parts.push(`${String(secs).padStart(2, "0")}s`); 
  return parts.join(" ");
}

export default function QuotaStatus({
  limit = 7,
  enablePolling = false,   
  pollInterval = 15000,
  remainingOverride = null,
  nextResetAtOverride = null,
  className = "",
}: Props) {
  const [dailyAppliedCount, setDailyAppliedCount] = useState<number | null>(null);
  const [dailyAppliedResetIso, setDailyAppliedResetIso] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number>(Date.now());
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => {
      mountedRef.current = false;
      clearInterval(id);
    };
  }, []);

  const fetchQuota = async () => {
    try {
      const user: any = await getProfile();
      if (!mountedRef.current) return;

      if (typeof user.dailyAppliedCount === "number") {
        setDailyAppliedCount(user.dailyAppliedCount);
      } else if (Array.isArray(user.appliedCompanies)) {
        setDailyAppliedCount(user.appliedCompanies.length);
      } else {
        setDailyAppliedCount(null);
      }

      if (user.nextResetAt) {
        setDailyAppliedResetIso(user.nextResetAt);
      } else if (user.dailyAppliedReset) {
        setDailyAppliedResetIso(new Date(user.dailyAppliedReset).toISOString());
      } else {
        setDailyAppliedResetIso(null);
      }
    } catch (err) {
      console.error("QuotaStatus fetchProfile error:", err);
    }
  };
  useEffect(() => {
  const unsub = subscribeQuotaRefresh(fetchQuota);
  return () => unsub();
  }, []);
  useEffect(() => {
    mountedRef.current = true;
    if (remainingOverride === null || nextResetAtOverride === null) {
      fetchQuota();
    }

    if (!enablePolling) return () => { mountedRef.current = false; };

    const pid = setInterval(fetchQuota, pollInterval);
    return () => {
      mountedRef.current = false;
      clearInterval(pid);
    };
  }, [enablePolling, pollInterval, remainingOverride, nextResetAtOverride]);

  // calcul du crédit restant
  let remaining: number | null = null;
  if (typeof remainingOverride === "number") {
    remaining = Math.max(0, Math.min(limit, remainingOverride));
  } else if (typeof dailyAppliedCount === "number") {
    remaining = Math.max(0, Math.min(limit, limit - dailyAppliedCount));
  }

  // calcul du temps avant reset
  let nextResetMs: number | null = null;
  if (nextResetAtOverride) {
    const parsed = Date.parse(nextResetAtOverride);
    if (!Number.isNaN(parsed)) nextResetMs = parsed;
  } else if (dailyAppliedResetIso) {
    const parsed = Date.parse(dailyAppliedResetIso);
    if (!Number.isNaN(parsed)) {
      nextResetMs = parsed + 24 * 3600 * 1000;
    }
  }

  const timeLeftMs = nextResetMs ? Math.max(0, nextResetMs - nowMs) : null;

  return (
    <div
      className={`${className} gap-2 rounded-full z-1 bg-gradient-to-r from-indigo-500 to-purple-500 px-6 py-2 text-white font-semibold shadow-md `}
      role="status"
      aria-live="polite"
    >
      <div className="font-semibold text-white text-sm">
        {remaining === null ? (
          "…"
        ) : remaining > 0 ? (
          `Crédit : ${remaining}`
        ) : timeLeftMs !== null ? (
          `Crédits dans : ${formatDurationHuman(timeLeftMs)}`
        ) : (
          "Prochains crédits bientôt"
        )}
      </div>
    </div>
  );
}
