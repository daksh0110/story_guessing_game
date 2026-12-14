import { useState, type FormEvent } from "react";
import { useSession } from "@/hooks/useSession";
import { navigateTo } from "@/hooks/useHashRoute";
import { validateUsername } from "@/utils/validation";
import { USERNAME_MAX_LENGTH } from "@/constants/game";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import heroFallback from "@/assets/images/hero.png";

const STITCH_HERO_IMAGE =
  "https://lh3.googleusercontent.com/aida/ALJJyrCbQDmMIwSRxxJdauI3mru6nofPU3sTVXECpQU2V-3BsiXsdE90_kIqBYkR0Ya1sIKOCKVKP8riTWclQxvmCAPKJm-MEEL0D16MNtzXYWNcXZQYsFlIDd-EiXmB13VZnny7x5GswSW7xNIEH7TBgAl-05EDcFCobGbx5h6WD1oZLfjkN1swL0RzKzuMg6FPDR4uUs1OTM-7JUq5PGr2t2X4YZ9QPOtJinvhzJP48x5jkPzcS4c9eNzVmNEi";

const HOW_IT_WORKS = [
  {
    text: "Artists each get one secret scene card and draw only their panel.",
    badgeClass: "bg-[#012D1D] text-white",
  },
  {
    text: "Guessers watch the comic come together live, without seeing prompts.",
    badgeClass: "bg-[#006C48] text-white",
  },
  {
    text: "Everyone reveals the real scenes and scores how close the guess came.",
    badgeClass: "bg-[#FFF1D6] text-[#4F0E00] border border-[#F4A261]",
  },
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
    <div className="app-screen grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
      <section className="flex flex-col gap-6 lg:col-span-6">
        <div className="inline-flex items-center gap-2 self-start rounded-full border border-[#52B788]/40 bg-[#D8F3DC] px-3.5 py-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#006C48]" />
          <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#012D1D]">
            A party game for drawers &amp; detectives
          </span>
        </div>

        <div className="flex flex-col gap-4">
          <h1 className="font-display text-[32px] font-bold leading-[38px] tracking-[-0.025em] text-[#012D1D] md:text-[52px] md:leading-[58px]">
            One story. A thousand ways to draw it.
          </h1>
          <p className="max-w-prose text-base leading-6 text-[#414844]">
            Teams split between sketchpad and detective desk. Artists draw their secret scene card blind, and guessers piece the whole comic together from the drawings alone.
          </p>
        </div>

        <ol className="grid grid-cols-1 gap-2">
          {HOW_IT_WORKS.map((step, index) => (
            <li
              key={step.text}
              className="flex items-center gap-4 rounded-[20px] border border-[#C1C8C2]/60 bg-white p-4 shadow-sm"
            >
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold ${step.badgeClass}`}
              >
                {index + 1}
              </span>
              <p className="text-sm leading-[21px] text-[#1C1C17]">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="flex min-w-0 flex-col gap-6 lg:col-span-6">
        <div className="relative overflow-hidden rounded-[28px] border border-[#C1C8C2]/60 bg-[#1B4332] shadow-sm">
          <img
            src={STITCH_HERO_IMAGE}
            alt="Woodland friends sketching a comic strip together"
            className="h-44 w-full object-cover sm:h-56 md:h-64"
            loading="lazy"
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src = heroFallback;
            }}
          />
          <div className="flex items-center justify-between gap-2 bg-[#012D1D] px-6 py-2.5 text-white">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-base text-[#52B788]" aria-hidden="true">
                groups
              </span>
              <span className="text-xs font-semibold tracking-[0.02em] text-white">
                2–8 Players · 5 min rounds
              </span>
            </div>
            <span className="rounded-full bg-[#1B4332] px-3 py-0.5 text-xs font-semibold text-[#D8F3DC]">
              Party Edition
            </span>
          </div>
        </div>

        <article className="flex flex-col gap-4 rounded-[28px] bg-[#012D1D] p-6 text-white shadow-md md:p-8">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <header className="flex flex-col gap-1">
              <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#F4A261]">
                First, the introductions
              </span>
              <h2 className="font-display text-2xl font-semibold tracking-tight text-white">
                Who is in the story?
              </h2>
              <p className="text-sm text-[#86AF99]">
                Pick a name your friends will recognize.
              </p>
            </header>

            <TextField
              label="Your name"
              labelClassName="text-white"
              name="username"
              autoComplete="nickname"
              placeholder="Enter your player name"
              maxLength={USERNAME_MAX_LENGTH}
              value={draftName}
              error={error}
              onChange={(event) => {
                setDraftName(event.target.value);
                setError(null);
              }}
            />

            <footer className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2">
              <Button type="submit" block className="py-3.5">
                <span className="material-symbols-outlined text-base" aria-hidden="true">
                  add_circle
                </span>
                <span>Create a lobby</span>
              </Button>

              <Button
                variant="secondary"
                block
                onClick={() => continueTo("/join")}
                className="py-3.5"
              >
                <span className="material-symbols-outlined text-base" aria-hidden="true">
                  login
                </span>
                <span>Join a lobby</span>
              </Button>
            </footer>
          </form>
        </article>
      </section>
    </div>
  );
}
