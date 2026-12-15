import { useState, type FormEvent } from "react";
import { useSession } from "@/hooks/useSession";
import { navigateTo } from "@/hooks/useHashRoute";
import { useJoinRoomMutation } from "@/services/api/roomApi";
import { syncRoomFromBackend } from "@/services/roomService";
import { useAppDispatch } from "@/store";
import { setRoom } from "@/store/slices/gameSlice";
import { getSocketId, joinSocketRoom } from "@/utils/socket";
import { isValidRoomCode, normalizeRoomCode, isValidUsername } from "@/utils/validation";
import { getErrorMessage } from "@/utils/errors";
import { ROOM_CODE_LENGTH } from "@/constants/game";
import type { Team } from "@/types/game";
import Button from "@/components/ui/Button";
import StatusCard from "@/components/layout/StatusCard";
import clsx from "clsx";
import PhaserSceneBanner from "@/components/game/PhaserSceneBanner";

type JoinLobbyScreenProps = { initialCode?: string };

const roles: { value: Team; label: string; icon: string; description: string }[] = [
  { value: "artists", label: "Drawer", icon: "brush", description: "Illustrate the secret scene" },
  { value: "guessers", label: "Guesser", icon: "search", description: "Piece the story together" },
];

export default function JoinLobbyScreen({ initialCode = "" }: JoinLobbyScreenProps) {
  const { username } = useSession();
  const dispatch = useAppDispatch();
  const [joinRoomMutation, { isLoading: submitting }] = useJoinRoomMutation();
  const [code, setCode] = useState(normalizeRoomCode(initialCode));
  const [role, setRole] = useState<Team>("guessers");
  const [error, setError] = useState<string | null>(null);

  if (!isValidUsername(username)) {
    return (
      <StatusCard title="Choose your player name first" description="Head home and set your name before joining a party.">
        <Button onClick={() => navigateTo("/")}>Go to home</Button>
      </StatusCard>
    );
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!isValidRoomCode(code)) {
      setError(`Room codes are ${ROOM_CODE_LENGTH} characters long.`);
      return;
    }
    setError(null);
    try {
      const response = await joinRoomMutation({
        code: normalizeRoomCode(code),
        player_name: username.trim(),
        socket_id: getSocketId(),
        role,
      }).unwrap();
      if (response.success && response.data) {
        syncRoomFromBackend(response.data, response.data.current_player);
        dispatch(setRoom(response.data));
        joinSocketRoom(response.data.code, response.data.current_player?.id);
        navigateTo(`/lobby/${response.data.code}`);
      } else {
        setError(response.message || "Couldn't join that party. Check the code and try again.");
      }
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <main className="app-screen mx-auto w-full max-w-[1280px] px-4 pb-12 pt-4 sm:px-8 lg:px-16">
      <PhaserSceneBanner variant="join" title="Join a Party" subtitle="Grab your party ticket and jump into a story with friends." detail="ROOM CODE · ROLE · LET’S PLAY" />
      <header className="mb-7 flex items-center justify-between gap-3 rounded-full border border-[#c1c8c2]/70 bg-white/90 px-3 py-2 shadow-[0_3px_0_rgba(1,45,29,.08)]">
        <button type="button" onClick={() => navigateTo("/")} className="inline-flex items-center gap-2 rounded-full border-2 border-[#012d1d]/15 bg-white px-4 py-2.5 text-sm font-bold text-[#012d1d] shadow-[0_3px_0_rgba(1,45,29,.08)] transition hover:-translate-y-0.5">
          <span className="material-symbols-outlined text-lg" aria-hidden="true">home</span>
          Home
        </button>
        <div className="hidden rounded-full bg-[#012d1d] px-5 py-2.5 text-white shadow-[0_3px_0_#1b4332] sm:block">
          <span className="material-symbols-outlined mr-2 align-middle text-lg" aria-hidden="true">key</span>
          <span className="font-display text-lg">Join a Party</span>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#012d1d]/15 bg-white py-1 pl-1 pr-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#d8f3dc] font-display text-sm font-bold text-[#006c48]">{username.slice(0,1).toUpperCase()}</span>
          <span className="max-w-[110px] truncate text-xs font-bold text-[#012d1d] sm:text-sm">{username}</span>
        </div>
      </header>

      <div className="mb-5 sm:hidden">
        <p className="text-[11px] font-extrabold uppercase tracking-[.18em] text-[#006c48]">Ready for the next round?</p>
        <h1 className="font-display text-3xl font-bold text-[#012d1d]">Join a Party</h1>
      </div>

      <div className="grid items-stretch gap-5 lg:grid-cols-12 lg:gap-6">
        <section className="relative flex flex-col justify-center gap-7 overflow-hidden rounded-[28px] border-2 border-[#012d1d] bg-[#012d1d] p-6 text-white shadow-[0_8px_0_#1b4332] sm:p-8 lg:col-span-7 lg:p-9">
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full border-[28px] border-white/[.035]" />
          <div className="relative flex items-start justify-between gap-4">
            <div>
              <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[.18em] text-[#ffd166]">Party ticket</p>
              <h1 className="font-display text-3xl font-bold leading-tight tracking-tight sm:text-[40px]">Enter room code</h1>
              <p className="mt-2 max-w-md text-sm leading-6 text-[#86af99]">Ask your host for the 4-letter code on their screen.</p>
            </div>
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#ffd166] text-[#012d1d]">
              <span className="material-symbols-outlined text-2xl" aria-hidden="true">vpn_key</span>
            </span>
          </div>

          <form onSubmit={handleSubmit} className="relative flex flex-col gap-7">
            <label className="flex flex-col gap-2">
              <span className="text-xs font-bold tracking-wide text-[#d8f3dc]">4-letter room code</span>
              <input
                aria-label="4-letter room code"
                name="roomCode"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                maxLength={ROOM_CODE_LENGTH}
                placeholder="A B C D"
                value={code}
                onChange={(event) => { setCode(normalizeRoomCode(event.target.value)); setError(null); }}
                aria-invalid={Boolean(error)}
                className="w-full rounded-[20px] border-4 border-[#ffd166] bg-white px-4 py-5 text-center font-mono text-3xl font-bold uppercase tracking-[.28em] text-[#012d1d] outline-none transition placeholder:text-[#9aa39d] focus:ring-4 focus:ring-[#52b788]/35 sm:py-6 sm:text-[40px]"
              />
              {error && <span role="alert" className="text-sm font-semibold text-[#ffd166]">{error}</span>}
            </label>

            <fieldset className="flex flex-col gap-3">
              <legend className="mb-1 text-xs font-bold tracking-wide text-[#d8f3dc]">Preferred role</legend>
              <div className="grid grid-cols-2 gap-3">
                {roles.map((item) => {
                  const selected = role === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setRole(item.value)}
                      className={clsx(
                        "flex min-h-[72px] items-center justify-center gap-2 rounded-[20px] border-2 px-3 py-4 transition duration-150 hover:-translate-y-0.5",
                        selected
                          ? "border-white bg-[#d8f3dc] text-[#012d1d] shadow-[0_4px_0_#1b4332]"
                          : "border-[#52b788]/35 bg-[#1b4332] text-white hover:border-[#52b788]/70",
                      )}
                    >
                      <span className={clsx("material-symbols-outlined text-xl", selected ? "text-[#006c48]" : "text-[#ffd166]")} aria-hidden="true">{item.icon}</span>
                      <span className="font-display text-base font-semibold">{item.label}</span>
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-[#86af99]">{roles.find((item) => item.value === role)?.description}</p>
            </fieldset>

            <div className="border-t border-[#86af99]/30 pt-5">
              <Button type="submit" block disabled={submitting} className="min-h-[58px] border-2 border-white bg-[#c23e2d] text-lg font-bold text-white shadow-[0_4px_0_#0f0e0a] hover:bg-[#a83225] disabled:opacity-70">
                <span className="material-symbols-outlined text-xl" aria-hidden="true">login</span>
                {submitting ? "Joining the party…" : "Join the Party!"}
              </Button>
            </div>
          </form>
        </section>

        <aside className="flex flex-col gap-5 rounded-[28px] border-2 border-[#012d1d]/15 bg-white p-6 shadow-[0_5px_0_rgba(1,45,29,.08)] sm:p-8 lg:col-span-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[.16em] text-[#006c48]">Find your crew</p>
              <h2 className="font-display text-2xl font-bold text-[#012d1d]">Friends Playing Now</h2>
            </div>
            <span className="relative flex h-3 w-3 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#52b788] opacity-40" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-[#52b788]" />
            </span>
          </div>
          <div className="flex flex-1 flex-col justify-center rounded-[22px] border-2 border-dashed border-[#c1c8c2] bg-[#f7f3eb] p-6 text-center">
            <span className="material-symbols-outlined mb-3 text-4xl text-[#006c48]" aria-hidden="true">groups</span>
            <h3 className="font-display text-lg font-bold text-[#012d1d]">Your friends' tables will show up here</h3>
            <p className="mt-2 text-sm leading-6 text-[#65716a]">For now, grab the room code from your host and jump straight into their party.</p>
          </div>
          <div className="rounded-[20px] bg-[#d8f3dc] p-4">
            <p className="text-xs font-extrabold uppercase tracking-[.12em] text-[#006c48]">Quick party tip</p>
            <p className="mt-1 text-sm font-semibold leading-6 text-[#012d1d]">Pick Drawer to sketch a secret scene, or Guesser to connect the clues and rebuild the story.</p>
          </div>
          <button type="button" onClick={() => navigateTo("/create")} className="inline-flex items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-bold text-[#006c48] transition hover:bg-[#f7f3eb]">
            <span className="material-symbols-outlined" aria-hidden="true">add_circle</span>
            Create your own party instead
          </button>
        </aside>
      </div>
    </main>
  );
}
