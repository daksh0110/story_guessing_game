import { useState, type FormEvent } from "react";
import { useSession } from "@/hooks/useSession";
import { navigateTo } from "@/hooks/useHashRoute";
import { validateUsername } from "@/utils/validation";
import { USERNAME_MAX_LENGTH } from "@/constants/game";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import TextField from "@/components/ui/TextField";
import heroFallback from "@/assets/images/hero.png";

const HOW_IT_WORKS = [
  "Artists each get one secret scene card and draw only that.",
  "Guessers watch the comic come together, without any prompts.",
  "Everyone reveals the scenes and compares them to the story they guessed.",
];

export default function HomeScreen() {
  const { username, setUsername } = useSession();
  const [draftName, setDraftName] = useState(username);
  const [error, setError] = useState<string | null>(null);

  const continueTo = (path: string) => {
    const validationError = validateUsername(draftName);

    if (validationError) {
      setError(validationError);
      return;
    }

    setUsername(draftName);
    navigateTo(path);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    continueTo("/create");
  };

  return (
    <div className="app-screen grid items-center gap-8 py-5 lg:grid-cols-[1.08fr_.92fr] lg:gap-12 lg:py-10">
      <section className="relative space-y-6">
        <p className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white/80 px-4 py-2 text-xs font-bold uppercase tracking-[.14em] text-teal shadow-sm"><span className="h-2 w-2 rounded-full bg-coral" />
          A party game for drawers and detectives
        </p>

        <h1 className="max-w-2xl font-display text-5xl font-bold leading-[.98] tracking-[-.055em] sm:text-6xl lg:text-[4.5rem]">
          One story. A thousand ways to draw it.
        </h1>

        <p className="max-w-xl text-base leading-8 text-muted sm:text-lg">
          Teams work from hidden fragments of one story. Artists draw their piece blind,
          and guessers piece the whole thing together from the drawings alone.
        </p>

        <ol className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
          {HOW_IT_WORKS.map((step, index) => (
            <li key={step} className="flex items-start gap-3 rounded-2xl border border-ink/5 bg-white/70 p-3 shadow-sm sm:flex-col sm:p-4 lg:flex-row lg:p-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ink font-display text-sm font-bold text-sun">
                {index + 1}
              </span>
              <span className="pt-1">{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="flex min-w-0 flex-col gap-5">
        <div className="relative overflow-hidden rounded-[1.75rem] border border-ink/10 bg-white p-2 shadow-[0_24px_60px_-35px_rgba(1,45,29,.35)]">
          <img src="https://lh3.googleusercontent.com/aida/ALJJyrCbQDmMIwSRxxJdauI3mru6nofPU3sTVXECpQU2V-3BsiXsdE90_kIqBYkR0Ya1sIKOCKVKP8riTWclQxvmCAPKJm-MEEL0D16MNtzXYWNcXZQYsFlIDd-EiXmB13VZnny7x5Gsw" alt="Friends sketching a comic strip together" className="h-44 w-full rounded-[1.25rem] object-cover sm:h-52" loading="lazy" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = heroFallback; }} />
          <div className="flex items-center justify-between gap-3 px-3 py-3">
            <span className="font-display text-sm font-bold text-ink">Your table is waiting</span>
            <span className="rounded-full bg-teal/10 px-3 py-1 text-xs font-bold text-teal-dark">2–8 players</span>
          </div>
        </div>
      <Card className="relative overflow-hidden border border-ink/10 !bg-teal !text-white p-6 shadow-[0_28px_80px_-30px_rgba(1,45,29,.45)] sm:p-8"><div className="pointer-events-none absolute -right-14 -top-16 h-48 w-48 rounded-full border-[28px] border-white/5" /><div className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-teal/20 blur-3xl" />
        <form onSubmit={handleSubmit} className="relative space-y-6">
          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[.24em] text-sun">First, the introductions</p><h2 className="font-display text-3xl font-bold tracking-tight">Who is in the story?</h2>
            <p className="text-sm text-white/60">Pick a name your friends will recognize.</p>
          </div>

          <TextField
            label="Your name"
            name="username"
            autoComplete="nickname"
            placeholder="e.g. Pixel Pirate"
            maxLength={USERNAME_MAX_LENGTH}
            value={draftName}
            error={error}
            onChange={(event) => {
              setDraftName(event.target.value);
              setError(null);
            }}
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <Button type="submit" block className="bg-coral py-3.5 shadow-lg shadow-coral/20 hover:bg-coral-dark">
              Create a lobby
            </Button>

            <Button variant="ghost" block onClick={() => continueTo("/join")} className="!border-white/15 !bg-white/10 !text-white py-3.5 hover:!border-white/30 hover:!bg-white/15">
              Join a lobby
            </Button>
          </div>
        </form>
      </Card>
      </section>
    </div>
  );
}
