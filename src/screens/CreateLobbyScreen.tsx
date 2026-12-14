import { useState, type FormEvent } from "react";
import { useSession } from "@/hooks/useSession";
import { navigateTo } from "@/hooks/useHashRoute";
import {
  useCreateRoomMutation,
  useJoinRoomMutation,
} from "@/services/api/roomApi";
import { syncRoomFromBackend } from "@/services/roomService";
import { useAppDispatch } from "@/store";
import { setRoom } from "@/store/slices/gameSlice";
import { getSocketId, joinSocketRoom } from "@/utils/socket";
import {
  isValidRoomCode,
  isValidUsername,
  normalizeRoomCode,
} from "@/utils/validation";
import { getErrorMessage } from "@/utils/errors";
import {
  CATEGORIES,
  DIFFICULTIES,
  MAX_PLAYER_OPTIONS,
  ROOM_CODE_LENGTH,
} from "@/constants/game";
import type { Category, Difficulty, Team } from "@/types/game";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import OptionGroup from "@/components/ui/OptionGroup";
import StatusCard from "@/components/layout/StatusCard";
import clsx from "clsx";

type CreateLobbyScreenProps = {
  /** Prefilled when opened from a join/invite link. */
  initialCode?: string;
};

const ROLE_OPTIONS: readonly Team[] = ["artists", "guessers"];
const ROLE_LABELS: Record<Team, string> = {
  artists: "Drawer",
  guessers: "Guesser",
};

export default function CreateLobbyScreen({
  initialCode = "",
}: CreateLobbyScreenProps) {
  const { username } = useSession();
  const dispatch = useAppDispatch();
  const [createRoomMutation, { isLoading: creating }] =
    useCreateRoomMutation();
  const [joinRoomMutation, { isLoading: joining }] =
    useJoinRoomMutation();

  const [category, setCategory] = useState<Category>("Comedy");
  const [difficulty, setDifficulty] = useState<Difficulty>("Medium");
  const [maxPlayers, setMaxPlayers] = useState(MAX_PLAYER_OPTIONS[1]);
  const [role, setRole] = useState<Team>("artists");

  const [joinCode, setJoinCode] = useState(normalizeRoomCode(initialCode));
  const [joinRole, setJoinRole] = useState<Team>("guessers");
  const [createError, setCreateError] = useState<string | null>(null);
  const [joinError, setJoinError] = useState<string | null>(null);

  if (!isValidUsername(username)) {
    return (
      <StatusCard
        title="Add your name first"
        description="Head back to the home page and choose a display name."
      >
        <Button onClick={() => navigateTo("/")}>Go to home</Button>
      </StatusCard>
    );
  }

  const handleCreate = async (event: FormEvent) => {
    event.preventDefault();
    setCreateError(null);

    try {
      const response = await createRoomMutation({
        player_name: username,
        configuration: {
          category,
          difficulty: difficulty.toLowerCase(),
          max_players: maxPlayers,
        },
        socket_id: getSocketId(),
        role,
      }).unwrap();

      if (response.success && response.data) {
        syncRoomFromBackend(response.data, response.data.current_player);
        dispatch(setRoom(response.data));
        joinSocketRoom(response.data.code, response.data.current_player?.id);
        navigateTo(`/lobby/${response.data.code}`);
      } else {
        setCreateError(response.message || "Failed to create room.");
      }
    } catch (err) {
      setCreateError(getErrorMessage(err));
    }
  };

  const handleJoin = async (event: FormEvent) => {
    event.preventDefault();

    if (!isValidRoomCode(joinCode)) {
      setJoinError(`Room codes are ${ROOM_CODE_LENGTH} characters long.`);
      return;
    }

    setJoinError(null);

    try {
      const response = await joinRoomMutation({
        code: normalizeRoomCode(joinCode),
        player_name: username,
        socket_id: getSocketId(),
        role: joinRole,
      }).unwrap();

      if (response.success && response.data) {
        syncRoomFromBackend(response.data, response.data.current_player);
        dispatch(setRoom(response.data));
        joinSocketRoom(response.data.code, response.data.current_player?.id);
        navigateTo(`/lobby/${response.data.code}`);
      } else {
        setJoinError(response.message || "Failed to join room.");
      }
    } catch (err) {
      setJoinError(getErrorMessage(err));
    }
  };

  return (
    <div className="app-screen mx-auto max-w-6xl space-y-6 py-4 sm:space-y-7 sm:py-6">
      <div className="flex flex-col gap-2">
        <p className="text-xs font-extrabold uppercase tracking-[.2em] text-teal">
          Set up your table
        </p>
        <h1 className="font-display text-3xl font-bold leading-tight text-ink sm:text-4xl">
          Create or join a lobby
        </h1>
        <p className="max-w-2xl text-sm leading-6 text-muted sm:text-base">
          Set the vibe for a brand-new room, or enter a 4-letter code from your host.
        </p>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12 lg:gap-5">
        <Card className="motion-card flex flex-col justify-between gap-6 border border-ink/10 bg-white p-5 shadow-[0_18px_55px_-34px_rgba(1,45,29,.24)] sm:p-7 lg:col-span-7">
          <form onSubmit={handleCreate} className="flex h-full flex-col gap-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-ink sm:text-2xl">
                  Create a lobby
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Set the vibe, then invite your friends with the room code.
                </p>
              </div>
              <span
                aria-hidden="true"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#D8F3DC] text-xl text-teal"
              >
                ✦
              </span>
            </div>

            <div className="space-y-2">
              <label htmlFor="category" className="block text-sm font-semibold text-ink">
                Story category
              </label>
              <select
                id="category"
                value={category}
                onChange={(event) => setCategory(event.target.value as Category)}
                className="w-full rounded-xl border border-ink/15 bg-[#F7F3EB] px-4 py-3 text-base text-ink outline-none transition focus:border-teal focus:ring-2 focus:ring-teal/15"
              >
                {CATEGORIES.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <OptionGroup
              label="Drawing difficulty"
              options={DIFFICULTIES}
              value={difficulty}
              onChange={setDifficulty}
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <OptionGroup
                label="Max players"
                options={MAX_PLAYER_OPTIONS}
                value={maxPlayers}
                formatOption={(num) => String(num)}
                onChange={setMaxPlayers}
              />

              <OptionGroup
                label="Your starting role"
                options={ROLE_OPTIONS}
                value={role}
                formatOption={(selectedRole) => ROLE_LABELS[selectedRole]}
                onChange={setRole}
              />
            </div>

            {createError && (
              <p role="alert" className="text-sm font-medium text-coral-dark">
                {createError}
              </p>
            )}

            <div className="mt-auto flex flex-col-reverse justify-end gap-3 border-t border-ink/10 pt-4 sm:flex-row">
              <Button variant="ghost" onClick={() => navigateTo("/")}>
                Back
              </Button>
              <Button type="submit" disabled={creating} className="sm:min-w-44">
                {creating ? "Creating…" : "Create lobby"}
              </Button>
            </div>
          </form>
        </Card>

        <Card className="motion-card flex flex-col justify-between gap-6 overflow-hidden border-0 !bg-ink p-5 !text-white shadow-[0_22px_55px_-32px_rgba(1,45,29,.5)] sm:p-7 lg:col-span-5">
          <form onSubmit={handleJoin} className="flex h-full flex-col gap-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold !text-white sm:text-2xl">
                  Join a lobby
                </h2>
                <p className="mt-1 text-sm text-white/70">
                  Ask the host for the 4-letter room code.
                </p>
              </div>
              <span
                aria-hidden="true"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-xl text-[#52B788]"
              >
                ↗
              </span>
            </div>

            <div className="space-y-2">
              <label htmlFor="join-room-code" className="block text-sm font-semibold text-white">
                Room code
              </label>
              <input
                id="join-room-code"
                name="roomCode"
                type="text"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                maxLength={ROOM_CODE_LENGTH}
                placeholder="A B C D"
                value={joinCode}
                onChange={(event) => {
                  setJoinCode(normalizeRoomCode(event.target.value));
                  setJoinError(null);
                }}
                aria-invalid={Boolean(joinError)}
                className="w-full rounded-xl border-2 border-[#52B788]/50 bg-white px-4 py-4 text-center font-mono text-2xl font-bold uppercase tracking-[.35em] text-ink outline-none placeholder:text-ink/25 focus:border-[#52B788] focus:ring-4 focus:ring-[#52B788]/20 sm:text-3xl"
              />
              {joinError && (
                <p role="alert" className="text-sm font-medium text-[#FFDAD6]">
                  {joinError}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <p className="text-sm font-semibold text-white">Preferred role</p>
              <div role="radiogroup" aria-label="Preferred role" className="grid grid-cols-2 gap-2">
                {ROLE_OPTIONS.map((option) => {
                  const selected = joinRole === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setJoinRole(option)}
                      className={clsx(
                        "inline-flex items-center justify-center rounded-full border px-3 py-2.5 text-sm font-bold transition",
                        selected
                          ? "border-[#D8F3DC] bg-[#D8F3DC] text-ink shadow-sm"
                          : "border-white/20 bg-white/10 text-white hover:bg-white/15",
                      )}
                    >
                      {ROLE_LABELS[option]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-auto border-t border-white/15 pt-4">
              <Button
                type="submit"
                block
                disabled={joining}
                className="!bg-[#D8F3DC] !text-ink shadow-sm hover:!bg-[#B7E4C7]"
              >
                {joining ? "Joining…" : "Join lobby"}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
