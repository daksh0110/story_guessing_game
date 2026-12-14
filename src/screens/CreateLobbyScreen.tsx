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
  normalizeRoomCode,
  validateUsername,
} from "@/utils/validation";
import { getErrorMessage } from "@/utils/errors";
import {
  CATEGORIES,
  DIFFICULTIES,
  DRAW_SECONDS_BY_DIFFICULTY,
  MAX_PLAYER_OPTIONS,
  ROOM_CODE_LENGTH,
  USERNAME_MAX_LENGTH,
} from "@/constants/game";
import type { Category, Difficulty, Team } from "@/types/game";
import Button from "@/components/ui/Button";
import OptionGroup from "@/components/ui/OptionGroup";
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
  const { username, setUsername } = useSession();
  const dispatch = useAppDispatch();
  const [createRoomMutation, { isLoading: creating }] =
    useCreateRoomMutation();
  const [joinRoomMutation, { isLoading: joining }] =
    useJoinRoomMutation();

  const [draftName, setDraftName] = useState(username);
  const [nameError, setNameError] = useState<string | null>(null);
  const [category, setCategory] = useState<Category>("Comedy");
  const [difficulty, setDifficulty] = useState<Difficulty>("Medium");
  const [maxPlayers, setMaxPlayers] = useState(MAX_PLAYER_OPTIONS[1]);
  const [role, setRole] = useState<Team>("artists");

  const [joinCode, setJoinCode] = useState(normalizeRoomCode(initialCode));
  const [joinRole, setJoinRole] = useState<Team>("guessers");
  const [createError, setCreateError] = useState<string | null>(null);
  const [joinError, setJoinError] = useState<string | null>(null);

  const ensureValidName = (): string | null => {
    const validationError = validateUsername(draftName);
    if (validationError) {
      setNameError(validationError);
      return null;
    }
    setNameError(null);
    setUsername(draftName);
    return draftName.trim();
  };

  const handleCreate = async (event: FormEvent) => {
    event.preventDefault();
    setCreateError(null);

    const playerName = ensureValidName();
    if (!playerName) return;

    try {
      const response = await createRoomMutation({
        player_name: playerName,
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

    const playerName = ensureValidName();
    if (!playerName) return;

    if (!isValidRoomCode(joinCode)) {
      setJoinError(`Room codes are ${ROOM_CODE_LENGTH} characters long.`);
      return;
    }

    setJoinError(null);

    try {
      const response = await joinRoomMutation({
        code: normalizeRoomCode(joinCode),
        player_name: playerName,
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
    <div className="app-screen mx-auto flex max-w-6xl flex-col gap-6">
      <div className="flex flex-col gap-1">
        <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#006C48]">
          Set up your table
        </span>
        <h1 className="font-display text-[28px] font-bold leading-[34px] tracking-[-0.02em] text-[#012D1D] md:text-[40px] md:leading-[46px]">
          Create or join a lobby
        </h1>
        <p className="text-base text-[#414844]">
          Set the vibe for a brand-new room, or enter a 4-letter code from your host.
        </p>
      </div>

      <label className="flex flex-col gap-1.5 rounded-[24px] border border-[#C1C8C2]/60 bg-white p-5 shadow-sm">
        <span className="text-xs font-semibold tracking-[0.02em] text-[#1C1C17]">
          Your player name
        </span>
        <input
          id="lobby-player-name"
          name="username"
          type="text"
          autoComplete="nickname"
          placeholder="Enter your player name"
          maxLength={USERNAME_MAX_LENGTH}
          value={draftName}
          onChange={(event) => {
            setDraftName(event.target.value);
            setNameError(null);
          }}
          aria-invalid={Boolean(nameError)}
          className="w-full max-w-md rounded-2xl border border-[#C1C8C2] bg-[#F7F3EB] px-4 py-3 text-base text-[#1C1C17] outline-none focus:border-[#012D1D] focus:ring-2 focus:ring-[#52B788]/30"
        />
        {nameError && (
          <p role="alert" className="text-xs font-semibold text-[#BA1A1A]">
            {nameError}
          </p>
        )}
      </label>

      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        <article className="flex flex-col justify-between gap-6 rounded-[28px] border border-[#C1C8C2]/60 bg-white p-6 shadow-sm md:p-8 lg:col-span-7">
          <form onSubmit={handleCreate} className="flex h-full flex-col justify-between gap-6">
            <div className="flex flex-col gap-6">
              <header className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#012D1D]">
                    Create a lobby
                  </h2>
                  <p className="text-sm text-[#414844]">
                    Set the vibe, then invite friends with the room code.
                  </p>
                </div>
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#D8F3DC] text-[#006C48]">
                  <span className="material-symbols-outlined text-xl" aria-hidden="true">
                    tune
                  </span>
                </div>
              </header>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold tracking-[0.02em] text-[#1C1C17]">
                  Story category
                </span>
                <select
                  id="category"
                  value={category}
                  onChange={(event) => setCategory(event.target.value as Category)}
                  className="w-full rounded-2xl border border-[#C1C8C2] bg-[#F7F3EB] px-4 py-3 text-base text-[#1C1C17] outline-none focus:border-[#012D1D] focus:ring-2 focus:ring-[#52B788]/30"
                >
                  {CATEGORIES.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>

              <OptionGroup
                label="Drawing difficulty"
                options={DIFFICULTIES}
                value={difficulty}
                formatOption={(diff) => `${diff} (${DRAW_SECONDS_BY_DIFFICULTY[diff]}s)`}
                onChange={(nextDifficulty) => setDifficulty(nextDifficulty)}
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <OptionGroup
                  label="Max players"
                  options={MAX_PLAYER_OPTIONS}
                  value={maxPlayers}
                  formatOption={(num) => String(num)}
                  onChange={(nextMax) => setMaxPlayers(nextMax)}
                />

                <OptionGroup
                  label="Your starting role"
                  options={ROLE_OPTIONS}
                  value={role}
                  formatOption={(selectedRole) => ROLE_LABELS[selectedRole]}
                  onChange={(nextRole) => setRole(nextRole)}
                />
              </div>

              {createError && (
                <p role="alert" className="text-sm font-semibold text-[#BA1A1A]">
                  {createError}
                </p>
              )}
            </div>

            <footer className="flex flex-col-reverse items-center justify-end gap-2 border-t border-[#C1C8C2]/40 pt-4 sm:flex-row">
              <Button variant="ghost" onClick={() => navigateTo("/")} className="w-full sm:w-auto">
                <span className="material-symbols-outlined text-base" aria-hidden="true">
                  arrow_back
                </span>
                <span>Back</span>
              </Button>
              <Button type="submit" disabled={creating} className="w-full px-7 py-3.5 sm:w-auto">
                <span className="material-symbols-outlined text-base" aria-hidden="true">
                  rocket_launch
                </span>
                <span>{creating ? "Creating…" : "Create lobby"}</span>
              </Button>
            </footer>
          </form>
        </article>

        <article className="flex flex-col justify-between gap-6 rounded-[28px] bg-[#012D1D] p-6 text-white shadow-md md:p-8 lg:col-span-5">
          <form onSubmit={handleJoin} className="flex h-full flex-col justify-between gap-6">
            <div className="flex flex-col gap-6">
              <header className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-white">
                    Join a lobby
                  </h2>
                  <p className="text-sm text-[#86AF99]">
                    Ask the host for the 4-letter room code.
                  </p>
                </div>
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1B4332] text-[#52B788]">
                  <span className="material-symbols-outlined text-xl" aria-hidden="true">
                    key
                  </span>
                </div>
              </header>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold tracking-[0.02em] text-white">
                  Room code
                </span>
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
                  className="w-full rounded-2xl border-2 border-[#52B788]/50 bg-white px-4 py-4 text-center font-mono text-[28px] font-bold uppercase tracking-widest text-[#012D1D] placeholder:text-[#717973]/50 focus:border-[#52B788] focus:outline-none focus:ring-2 focus:ring-[#52B788]/40"
                />
                {joinError && (
                  <p role="alert" className="text-xs font-semibold text-[#FFDAD6]">
                    {joinError}
                  </p>
                )}
              </label>

              <div className="flex flex-col gap-1.5">
                <p className="text-xs font-semibold tracking-[0.02em] text-white">
                  Preferred role
                </p>
                <div role="radiogroup" aria-label="Preferred role" className="flex gap-2">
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
                          "inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold transition",
                          selected
                            ? "bg-[#D8F3DC] text-[#012D1D] shadow-sm"
                            : "border border-[#52B788]/30 bg-[#1B4332] text-white hover:bg-[#1B4332]/80",
                        )}
                      >
                        <span className="material-symbols-outlined text-sm" aria-hidden="true">
                          {option === "artists" ? "brush" : "search"}
                        </span>
                        <span>{ROLE_LABELS[option]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <footer className="border-t border-white/15 pt-4">
              <Button
                type="submit"
                variant="ghost"
                block
                disabled={joining}
                className="border-0 bg-[#D8F3DC] py-3.5 !text-[#012D1D] hover:bg-[#92F7C3]"
              >
                <span className="material-symbols-outlined text-base" aria-hidden="true">
                  login
                </span>
                <span>{joining ? "Joining…" : "Join lobby"}</span>
              </Button>
            </footer>
          </form>
        </article>
      </div>
    </div>
  );
}
