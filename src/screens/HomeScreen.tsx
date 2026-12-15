import { useState, type FormEvent } from "react";
import { useSession } from "@/hooks/useSession";
import { navigateTo } from "@/hooks/useHashRoute";
import { validateUsername } from "@/utils/validation";
import { USERNAME_MAX_LENGTH } from "@/constants/game";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";

const AVATARS = ["🦊", "🐸", "🐻", "🐼", "🐯", "🐙"];

export default function HomeScreen() {
  const { username, setUsername } = useSession();
  const [draftName, setDraftName] = useState(username);
  const [error, setError] = useState<string | null>(null);

  const continueTo = (path: string) => {
    const validationError = validateUsername(draftName);
    if (validationError) { setError(validationError); return; }
    setUsername(draftName);
    navigateTo(path);
  };
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    continueTo("/create");
  };

  return (
    <div className="sf-home app-screen relative isolate min-h-[100svh] overflow-hidden bg-[#0B3024] px-4 py-5 text-white sm:px-8 lg:px-12">
      <div className="pointer-events-none absolute inset-0 -z-10 opacity-30" style={{backgroundImage:"radial-gradient(#8bc5a0 1px, transparent 1px)",backgroundSize:"24px 24px"}} />
      <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between">
        <button type="button" onClick={() => navigateTo("/")} className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-[#f8e8bd] bg-[#f4a261] text-2xl shadow-[0_4px_0_#8f4c24]">✏️</span>
          <span className="font-display text-2xl font-bold tracking-tight text-[#fff8e9]">StoryFrames</span>
        </button>
        <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[.2em] text-[#d8f3dc]">The party drawing game</span>
      </div>

      <main className="mx-auto grid min-h-[calc(100svh-88px)] w-full max-w-[1440px] items-center gap-10 py-10 lg:grid-cols-[1.08fr_.92fr] lg:gap-16">
        <section className="flex flex-col items-start">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#f4a261]/50 bg-[#f4a261]/10 px-4 py-2 text-xs font-bold text-[#ffd18f]">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#ffd166]" /> 2–8 PLAYERS · ONE VERY SILLY STORY
          </div>
          <h1 className="max-w-3xl font-display text-[clamp(3.4rem,8vw,7.4rem)] font-bold leading-[.91] tracking-[-.055em] text-[#fff8e9]">
            Draw a little.<br/><span className="text-[#ffd166]">Guess a lot.</span>
          </h1>
          <p className="mt-7 max-w-xl text-base leading-7 text-[#b9d4c4] sm:text-lg">
            Your friends draw secret scenes. You connect the clues. Somehow, it becomes a story nobody planned.
          </p>

          <div className="mt-10 grid w-full max-w-xl grid-cols-3 gap-3">
            {AVATARS.slice(0,3).map((avatar, i) => (
              <div key={avatar} className={`flex min-h-[116px] flex-col items-center justify-center rounded-[26px] border-2 border-white/10 ${i===1?"-translate-y-3 bg-[#f4a261]":"bg-[#164936]"} shadow-[0_6px_0_rgba(0,0,0,.18)]`}>
                <span className="text-4xl">{avatar}</span>
                <span className={`mt-2 text-[10px] font-extrabold uppercase tracking-widest ${i===1?"text-[#4f260f]":"text-[#c6e3d0]"}`}>{["The doodler","The wildcard","The detective"][i]}</span>
              </div>
            ))}
          </div>

          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-[#9cbea9]">
            <span>✦ No drawing skills needed</span><span>✦ Live multiplayer</span><span>✦ Maximum chaos</span>
          </div>
        </section>

        <section className="relative mx-auto w-full max-w-[560px]">
          <div className="absolute -right-5 -top-7 rotate-12 rounded-xl bg-[#ffd166] px-4 py-2 font-display text-sm font-bold text-[#4f260f] shadow-lg">LET’S PLAY!</div>
          <div className="rounded-[34px] border-[3px] border-[#f5e8ce] bg-[#fff9eb] p-5 text-[#173d2c] shadow-[0_14px_0_#061d16,0_30px_70px_rgba(0,0,0,.3)] sm:p-8">
            <div className="mb-7 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-[#9b6b3d]">Player one</p>
                <h2 className="mt-1 font-display text-3xl font-bold">Grab your seat</h2>
              </div>
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#d8f3dc] text-2xl">🎟️</span>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <TextField label="Your player name" name="username" autoComplete="nickname" placeholder="What should we call you?" maxLength={USERNAME_MAX_LENGTH} value={draftName} error={error} onChange={(event) => {setDraftName(event.target.value);setError(null);}} />
              <Button type="submit" block className="!min-h-[60px] !rounded-2xl !border-2 !border-[#7e2d20] !bg-[#c23e2d] !text-lg !font-extrabold !text-white !shadow-[0_5px_0_#7e2d20] hover:!-translate-y-0.5 hover:!bg-[#ad3527]">
                <span className="material-symbols-outlined" aria-hidden="true">sports_esports</span>
                Create a game
              </Button>
              <div className="flex items-center gap-3 text-[10px] font-extrabold uppercase tracking-[.18em] text-[#9b9b84]"><span className="h-px flex-1 bg-[#e5ddca]"/> OR JOIN FRIENDS <span className="h-px flex-1 bg-[#e5ddca]"/></div>
              <Button type="button" variant="secondary" block onClick={() => continueTo("/join")} className="!min-h-[54px] !rounded-2xl !border-2 !border-[#174d37] !bg-[#d8f3dc] !font-extrabold !text-[#174d37] !shadow-[0_4px_0_#9bc9a8]">
                <span className="material-symbols-outlined" aria-hidden="true">group_add</span>
                Join with a room code
              </Button>
            </form>
            <p className="mt-6 text-center text-[11px] font-medium text-[#8b8b75]">A tiny party game for your favorite people.</p>
          </div>
          <div className="mt-6 flex justify-center gap-2 text-xs font-bold text-[#c6e3d0]"><span>🎨 Draw</span><span>→</span><span>🕵️ Guess</span><span>→</span><span>😂 Reveal</span></div>
        </section>
      </main>
    </div>
  );
}
