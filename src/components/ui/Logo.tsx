import { cn } from "@/lib/utils";

/** Wordmark: MEW in serif, two tiny ceramic "ears" resting on the M. */
export function Logo({ className, withCafe = true, tone = "dark" }: { className?: string; withCafe?: boolean; tone?: "dark" | "light" }) {
  return (
    <span className={cn("inline-flex items-baseline gap-2", tone === "dark" ? "text-espresso" : "text-ivory", className)}>
      <span className="relative font-serif text-[1.55rem] font-normal leading-none tracking-[-0.02em]">
        <svg viewBox="0 0 40 10" className="absolute -top-[0.42em] left-[0.02em] h-[0.42em] w-[1.05em]" aria-hidden>
          <path d="M3 10 7.5 1.5 12 10Z" fill="currentColor" />
          <path d="M26 10 30.5 1.5 35 10Z" fill="currentColor" />
        </svg>
        MEW
      </span>
      {withCafe && <span className="font-sans text-[0.62rem] font-semibold uppercase tracking-[0.32em]">Café</span>}
    </span>
  );
}

/** Quiet inline marker for unfilled business details. */
export function Placeholder({ children }: { children: React.ReactNode }) {
  return (
    <span className="placeholder-chip" title="Editable placeholder — update in src/config/site.ts">
      <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" aria-hidden>
        <path d="M8.5 1.5 10.5 3.5 4 10H2V8Z" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
      </svg>
      {children}
    </span>
  );
}
