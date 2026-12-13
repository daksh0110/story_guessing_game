type ScenePromptCardProps = {
  /** The artist's private scene card. Omit it for guessers. */
  prompt?: string;
};

export default function ScenePromptCard({ prompt }: ScenePromptCardProps) {
  return (
    <div className="relative flex-1 overflow-hidden rounded-[1.5rem] bg-sun p-6 shadow-lg shadow-sun/20 sm:p-7">
      <p className="mb-3 text-[10px] font-extrabold uppercase tracking-[.24em] text-ink/60">
        {prompt ? "Your secret scene" : "Guessers"}
      </p>
      <p className="max-w-2xl font-display text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
        {prompt ?? "Watch the comic take shape, then rebuild the whole story."}
      </p>
    </div>
  );
}
