import { cn } from "@/lib/utils";
import { Reveal, SplitText } from "./Reveal";

interface Props {
  index?: string;
  eyebrow: string;
  title: string;
  korean?: string;
  intro?: string;
  align?: "left" | "center";
  className?: string;
}

export function SectionHeading({ index, eyebrow, title, korean, intro, align = "left", className }: Props) {
  return (
    <div className={cn(align === "center" ? "mx-auto text-center" : "", "max-w-3xl", className)}>
      <Reveal>
        <p className={cn("eyebrow flex items-center gap-3", align === "center" && "justify-center")}>
          {index && <span className="font-serif text-sm normal-case tracking-normal text-espresso/50">{index}</span>}
          <span className="h-px w-8 bg-espresso/30" aria-hidden />
          {eyebrow}
        </p>
      </Reveal>
      <SplitText text={title} className="mt-6 text-display-lg text-espresso text-balance" />
      {korean && (
        <Reveal delay={0.2}>
          <p lang="ko" className="mt-3 font-serif text-xl text-espresso/45">{korean}</p>
        </Reveal>
      )}
      {intro && (
        <Reveal delay={0.25}>
          <p className={cn("mt-7 max-w-xl text-[1.05rem] leading-relaxed text-charcoal-soft text-pretty", align === "center" && "mx-auto")}>
            {intro}
          </p>
        </Reveal>
      )}
    </div>
  );
}
