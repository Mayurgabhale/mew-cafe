/** Slow editorial ticker between sections (CSS-only; paused under reduced motion). */
export function Marquee({ items }: { items: string[] }) {
  const row = [...items, ...items];
  return (
    <div className="overflow-hidden border-y border-espresso/10 py-6" aria-hidden>
      <div className="flex w-max animate-marquee gap-12 whitespace-nowrap motion-reduce:animate-none">
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-12 font-serif text-3xl font-light italic text-espresso/70 md:text-4xl">
            {t}
            <svg viewBox="0 0 40 10" className="h-2.5 w-8 text-sage" aria-hidden>
              <path d="M3 10 7.5 1.5 12 10Z M26 10 30.5 1.5 35 10Z" fill="currentColor" />
            </svg>
          </span>
        ))}
      </div>
    </div>
  );
}
