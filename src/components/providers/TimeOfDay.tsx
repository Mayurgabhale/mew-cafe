"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

/**
 * Day-to-night café. The site follows the real time in Pune:
 *   morning 6–11 · afternoon 11–16 · golden hour 16–19 · night 19–6
 * Visitors can override it with the pull-cord light switch.
 * The current phase is written to <html data-tod="…"> for CSS moods.
 */

export type Phase = "morning" | "afternoon" | "golden" | "night";

interface Ctx {
  phase: Phase;
  auto: Phase;
  overridden: boolean;
  lightsOn: boolean;
  toggleLights: () => void;
  resetToAuto: () => void;
  timeLabel: string;
}

const TimeCtx = createContext<Ctx>({
  phase: "afternoon",
  auto: "afternoon",
  overridden: false,
  lightsOn: false,
  toggleLights: () => {},
  resetToAuto: () => {},
  timeLabel: "",
});
export const useTimeOfDay = () => useContext(TimeCtx);

function puneTime() {
  const parts = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());
  const h = Number(parts.find((p) => p.type === "hour")?.value ?? 12) % 24;
  const m = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return { h, m };
}

export function phaseFor(h: number): Phase {
  if (h >= 6 && h < 11) return "morning";
  if (h >= 11 && h < 16) return "afternoon";
  if (h >= 16 && h < 19) return "golden";
  return "night";
}

function label(h: number, m: number) {
  const h12 = ((h + 11) % 12) + 1;
  return `${h12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
}

export function TimeOfDayProvider({ children }: { children: ReactNode }) {
  const [auto, setAuto] = useState<Phase>("afternoon");
  const [override, setOverride] = useState<Phase | null>(null);
  const [timeLabel, setTimeLabel] = useState("");

  useEffect(() => {
    const tick = () => {
      const { h, m } = puneTime();
      setAuto(phaseFor(h));
      setTimeLabel(label(h, m));
    };
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);

  const phase = override ?? auto;

  useEffect(() => {
    document.documentElement.dataset.tod = phase;
  }, [phase]);

  const toggleLights = useCallback(() => {
    setOverride((cur) => {
      const now = cur ?? auto;
      if (now === "night") return auto === "night" ? "afternoon" : null; // lights off → daytime
      return "night"; // lights on → evening café
    });
  }, [auto]);

  const value = useMemo<Ctx>(
    () => ({
      phase,
      auto,
      overridden: override !== null,
      lightsOn: phase === "night",
      toggleLights,
      resetToAuto: () => setOverride(null),
      timeLabel,
    }),
    [phase, auto, override, toggleLights, timeLabel],
  );

  return <TimeCtx.Provider value={value}>{children}</TimeCtx.Provider>;
}
