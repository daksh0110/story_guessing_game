import type { ReactNode } from "react";

type ScenePromptCardProps = {
  /** The artist's private scene card. Omit it for guessers. */
  prompt?: string;
  action?: ReactNode;
};

export default function ScenePromptCard({ prompt, action }: ScenePromptCardProps) {
  return (
    <section className="flex flex-col justify-between gap-3 rounded-[16px] border border-[#F4A261] bg-[#FFF1D6] px-5 py-3.5 sm:flex-row sm:items-center">
      <div className="flex flex-col gap-0.5">
        <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#4F0E00]">
          {prompt ? "Your secret scene" : "Guessers"}
        </span>
        <h1 className="font-display text-xl font-semibold leading-snug text-[#1C1C17] sm:text-2xl">
          {prompt ?? "Watch the comic take shape, then rebuild the whole story."}
        </h1>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </section>
  );
}
