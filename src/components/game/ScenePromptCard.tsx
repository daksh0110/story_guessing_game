import type { ReactNode } from "react";

type ScenePromptCardProps = {
  /** The artist's private scene card. Omit it for guessers. */
  prompt?: string;
  action?: ReactNode;
};

export default function ScenePromptCard({ prompt, action }: ScenePromptCardProps) {
  const isArtist = Boolean(prompt);

  return (
    <section className="flex flex-col justify-between gap-2.5 rounded-[22px] border-2 border-warm-brown bg-accent-container px-4 py-3 shadow-[0_4px_0_0_#D6C5B3] sm:flex-row sm:items-center sm:px-6 sm:py-3.5">
      <div className="flex flex-col gap-0.5">
        <span className="text-[11px] font-bold uppercase tracking-[0.8px] text-on-accent-container">
          {isArtist ? "Your secret story" : "Guessers"}
        </span>
        <h1 className="font-headline text-[22px] leading-snug text-light-primary sm:text-[26px] sm:leading-[32px]">
          {prompt ?? "Watch the drawings come together, then guess the secret story."}
        </h1>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {action ?? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-warm-brown-light bg-light-surface-bright px-3 py-1 text-[11px] font-bold text-light-primary">
            <span
              className={`material-symbols-outlined text-[15px] ${
                isArtist ? "text-coral" : "text-light-secondary"
              }`}
              aria-hidden="true"
            >
              {isArtist ? "visibility_off" : "search"}
            </span>
            <span>{isArtist ? "Hidden from Guessers" : "Detective Desk"}</span>
          </span>
        )}
      </div>
    </section>
  );
}
