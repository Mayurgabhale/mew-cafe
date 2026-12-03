import { Reveal, SplitText } from "./Reveal";

/** Editorial header for inner pages. */
export function PageHeader({ eyebrow, title, korean, intro }: { eyebrow: string; title: string; korean?: string; intro?: string }) {
  return (
    <header className="container pb-16 pt-36 md:pb-24 md:pt-48">
      <Reveal>
        <p className="eyebrow flex items-center gap-3">
          <span className="h-px w-8 bg-espresso/30" aria-hidden />
          {eyebrow}
        </p>
      </Reveal>
      <SplitText as="h1" immediate delay={0.3} text={title} className="mt-6 max-w-5xl text-display-lg text-espresso text-balance" />
      {korean && (
        <Reveal delay={0.4}><p lang="ko" className="mt-3 font-serif text-xl text-espresso/45">{korean}</p></Reveal>
      )}
      {intro && (
        <Reveal delay={0.5}><p className="mt-8 max-w-xl text-[1.05rem] leading-relaxed text-charcoal-soft">{intro}</p></Reveal>
      )}
    </header>
  );
}
