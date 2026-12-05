import { cn } from "@/lib/utils";
import { Reveal, SplitText } from "./Reveal";

interface Props {
  /** @deprecated sections aren't a sequence — kept so existing calls still compile */
  index?: string;
  /** Short handwritten tag above the title, like a note on the café wall. */
  eyebrow: string;
  title: string;
  korean?: string;
  intro?: string;
  align?: "left" | "center";
  className?: string;
}

export function SectionHeading({ eyebrow, title, korean, intro, align = "left", className }: Props) {
  return (
    <div className={cn(align === "center" ? "mx-auto text-center" : "", "max-w-3xl", className)}>
      <p className={cn("eyebrow flex items-baseline gap-2.5", align === "center" && "justify-center")}>
        {eyebrow}
        {korean && (
          <span lang="ko" className="font-serif text-base text-espresso/45">
            {korean}
          </span>
        )}
      </p>
      <SplitText text={title} className="mt-4 text-display-lg text-espresso text-balance" />
      {intro && (
        <Reveal>
          <p className={cn("mt-7 max-w-xl text-[1.05rem] leading-relaxed text-charcoal-soft text-pretty", align === "center" && "mx-auto")}>
            {intro}
          </p>
        </Reveal>
      )}
    </div>
  );
}
