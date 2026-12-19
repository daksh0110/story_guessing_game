import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { useSession } from "@/hooks/useSession";
import { navigateTo } from "@/hooks/useHashRoute";
import { validateUsername } from "@/utils/validation";
import { USERNAME_MAX_LENGTH } from "@/constants/game";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import TextField from "@/components/ui/TextField";
import { ARCADE_EASE } from "@/constants/motion";
import { ArcadePop, ArcadeScreen } from "@/components/ui/ArcadeMotion";
import heroFallback from "@/assets/images/hero.png";
import heroWoodland from "@/assets/images/hero-woodland.jpg";

const HOW_IT_WORKS = [
  {
    text: "Drawers share one secret story and use Team Chat to plan who draws each part.",
    badgeClass: "bg-light-primary-container text-light-on-primary border-2 border-light-primary",
  },
  {
    text: "Drawers sketch live on their panels while Guessers watch the story take shape.",
    badgeClass: "bg-light-secondary text-light-on-secondary border-2 border-light-primary",
  },
  {
    text: "Guessers submit their final guess, then everyone reveals the story and match score.",
    badgeClass: "bg-accent text-on-accent border-2 border-warm-brown",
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
    <ArcadeScreen className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-center gap-4 py-1 lg:grid-cols-12 lg:gap-7 lg:py-2">
      {/* Left Intro Copy + Mobile Prioritized Cabinet + Desktop Steps */}
      <section className="flex flex-col gap-4 lg:col-span-6 lg:gap-5">
        <div className="flex flex-col items-start gap-2.5">
          <span className="inline-flex items-center gap-2 rounded-full border border-light-secondary/30 bg-light-secondary-container px-3 py-0.5 text-[11px] font-bold uppercase tracking-[0.6px] text-light-on-secondary-container shadow-[0_2px_0_0_rgba(59,103,81,0.18)]">
            <span className="h-2 w-2 rounded-full bg-success" />
            <span>A party game for drawers &amp; detectives</span>
          </span>

          <h1 className="font-headline text-[34px] leading-[38px] tracking-[-0.25px] text-light-primary md:text-[46px] md:leading-[50px] md:tracking-[-0.5px]">
            One story. A thousand ways to draw it.
          </h1>

          <p className="max-w-prose text-[15px] font-medium leading-[22px] text-light-on-surface-variant">
            Teams split into Drawers and Guessers. Drawers share one secret story, plan
            who draws each part, and sketch together live—while Guessers race to guess
            the sentence from the drawings.
          </p>
        </div>

        {/* Desktop How-to-Play Step Cards */}
        <ol className="hidden flex-col gap-3 lg:flex">
          {HOW_IT_WORKS.map((step, index) => (
            <motion.li
              key={step.text}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.24, delay: 0.06 * index, ease: ARCADE_EASE }}
              whileHover={{ y: -2 }}
              className="flex items-center gap-3.5 rounded-[16px] border-2 border-warm-brown-light bg-light-surface-container-lowest p-3.5 shadow-[0_4px_0_0_#D6C5B3]"
            >
              <span
                className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono text-[13px] ${step.badgeClass}`}
              >
                {index + 1}
              </span>
              <p className="text-[14px] font-medium leading-[20px] text-light-on-surface">
                {step.text}
              </p>
            </motion.li>
          ))}
        </ol>
      </section>

      {/* Right Column: Hero Artwork Card + Dark Forest Arcade Cabinet */}
      <section className="flex flex-col gap-4 lg:col-span-6 lg:gap-4">
        {/* Dark Green Cabinet prioritized first on mobile */}
        <ArcadePop delay={0.05} className="order-1 lg:order-2">
          <Card variant="cabinet" className="p-4 sm:p-5">
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <header className="flex flex-col gap-0.5">
                <span className="text-[11px] font-bold uppercase tracking-[0.8px] text-accent">
                  First, the introductions
                </span>
                <h2 className="font-headline text-[24px] leading-[28px] text-light-on-primary">
                  Who is in the story?
                </h2>
                <p className="text-[13px] font-medium text-light-on-primary-container">
                  Pick a name your friends will recognize.
                </p>
              </header>

              <TextField
                darkSurface
                label="Your name"
                name="username"
                autoComplete="nickname"
                placeholder="Enter your nickname"
                maxLength={USERNAME_MAX_LENGTH}
                value={draftName}
                error={error}
                className="py-2.5"
                onChange={(event) => {
                  setDraftName(event.target.value);
                  setError(null);
                }}
              />

              <footer className="grid grid-cols-1 gap-2.5 pt-0.5 sm:grid-cols-2">
                <Button type="submit" variant="primary" size="md" block>
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    add_circle
                  </span>
                  <span>Create a lobby</span>
                </Button>

                <Button
                  variant="secondary"
                  size="md"
                  block
                  onClick={() => continueTo("/join")}
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    login
                  </span>
                  <span>Join a lobby</span>
                </Button>
              </footer>
            </form>
          </Card>
        </ArcadePop>

        {/* Illustrated Hero Card */}
        <ArcadePop delay={0.1} className="order-2 lg:order-1">
          <Card variant="panel" noPadding className="overflow-hidden">
            <div className="relative h-44 overflow-hidden bg-light-surface-container sm:h-48 lg:h-[205px] xl:h-[230px]">
              <img
                src={heroWoodland}
                alt="Woodland friends sketching a comic strip together"
                className="h-full w-full object-cover object-center"
                loading="lazy"
                onError={(event) => {
                  event.currentTarget.onerror = null;
                  event.currentTarget.src = heroFallback;
                }}
              />
            </div>
            <footer className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-light-primary bg-light-primary-container px-4 py-2 text-light-on-primary">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] text-accent" aria-hidden="true">
                  groups
                </span>
                <span className="text-[13px] font-bold">2–8 Players · 5 min rounds</span>
              </div>
              <span className="rounded-full border border-light-on-primary-container/25 bg-light-secondary/40 px-3 py-0.5 text-[11px] font-bold text-light-on-primary-container">
                Party Edition
              </span>
            </footer>
          </Card>
        </ArcadePop>

        {/* Mobile How-to-Play Step Cards */}
        <ol className="order-3 flex flex-col gap-2.5 lg:hidden">
          {HOW_IT_WORKS.map((step, index) => (
            <li
              key={step.text}
              className="flex items-center gap-3 rounded-[16px] border-2 border-warm-brown-light bg-light-surface-container-lowest p-3.5 shadow-[0_3px_0_0_#D6C5B3]"
            >
              <span
                className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono text-[13px] ${step.badgeClass}`}
              >
                {index + 1}
              </span>
              <p className="text-[14px] font-medium leading-[20px] text-light-on-surface">
                {step.text}
              </p>
            </li>
          ))}
        </ol>
      </section>
    </ArcadeScreen>
  );
}
