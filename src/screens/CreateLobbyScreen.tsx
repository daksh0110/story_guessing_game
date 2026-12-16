import { useState, type FormEvent } from "react";
import clsx from "clsx";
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
import Card from "@/components/ui/Card";
import OptionGroup from "@/components/ui/OptionGroup";
import TextField from "@/components/ui/TextField";
import { ArcadePop, ArcadeScreen } from "@/components/ui/ArcadeMotion";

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
  const [createRoomMutation, { isLoading: creating }] = useCreateRoomMutation();
  const [joinRoomMutation, { isLoading: joining }] = useJoinRoomMutation();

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
    <ArcadeScreen className="mx-auto flex w-full max-w-6xl flex-col gap-5 py-2 md:py-4">
      <div className="flex flex-col gap-1">
        <span className="text-[11px] font-bold uppercase tracking-[0.8px] text-light-secondary">
          Set up your table
        </span>
        <h1 className="font-headline text-[28px] leading-[32px] text-light-primary md:text-[34px] md:leading-[40px]">
          Create or join a lobby
        </h1>
        <p className="text-[15px] font-medium text-light-on-surface-variant sm:text-[16px]">
          Set the vibe for a brand-new room, or enter a 4-letter code from your host.
        </p>
      </div>

      {/* Inline Player Name Bar (supports direct invite links #/join/CODE) */}
      <Card variant="elevated" className="p-4 sm:p-5">
        <div className="max-w-md">
          <TextField
            id="lobby-player-name"
            label="Your player name"
            name="username"
            autoComplete="nickname"
            placeholder="Enter your player name"
            maxLength={USERNAME_MAX_LENGTH}
            value={draftName}
            error={nameError}
            onChange={(event) => {
              setDraftName(event.target.value);
              setNameError(null);
            }}
          />
        </div>
      </Card>

      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* Join Card: Prioritized first on mobile, right column on desktop */}
        <ArcadePop delay={0.06} className="order-1 lg:order-2 lg:col-span-5">
          <Card variant="cabinet" className="flex h-full flex-col justify-between gap-5">
            <form onSubmit={handleJoin} className="flex h-full flex-col justify-between gap-5">
              <div className="flex flex-col gap-5">
                <header className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-headline text-[26px] leading-[32px] text-light-on-primary">
                      Join a lobby
                    </h2>
                    <p className="text-[13px] font-medium text-light-on-primary-container">
                      Ask the host for the 4-letter room code.
                    </p>
                  </div>
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] border border-light-on-primary-container/25 bg-light-secondary/40 text-accent">
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      key
                    </span>
                  </span>
                </header>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[13px] font-bold tracking-[0.3px] text-light-on-primary">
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
                    className="w-full rounded-[14px] border-2 border-warm-brown-light bg-light-surface-bright px-4 py-3.5 text-center font-mono text-[28px] leading-8 tracking-[4px] uppercase text-light-primary shadow-[inset_0_3px_6px_rgba(29,28,21,0.1)] placeholder:text-light-outline focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/40"
                  />
                  {joinError && (
                    <p role="alert" className="text-xs font-bold text-error-container">
                      {joinError}
                    </p>
                  )}
                </label>

                <div className="flex flex-col gap-1.5">
                  <p className="text-[13px] font-bold tracking-[0.3px] text-light-on-primary">
                    Preferred role
                  </p>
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
                            "inline-flex items-center justify-center gap-1.5 rounded-[14px] border-2 px-4 py-2.5 text-[13px] font-bold transition",
                            selected
                              ? "border-accent bg-light-secondary-container text-light-on-secondary-container shadow-[0_3px_0_0_#002717]"
                              : "border-light-on-primary-container/30 bg-light-secondary/50 text-light-on-primary hover:bg-light-secondary/70",
                          )}
                        >
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                            {option === "artists" ? "brush" : "search"}
                          </span>
                          <span>{ROLE_LABELS[option]}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <footer className="border-t border-light-on-primary-container/20 pt-4">
                <Button
                  type="submit"
                  variant="surface"
                  size="lg"
                  block
                  disabled={joining}
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    login
                  </span>
                  <span>{joining ? "Joining…" : "Join lobby"}</span>
                </Button>
              </footer>
            </form>
          </Card>
        </ArcadePop>

        {/* Create Card: Left column on desktop */}
        <ArcadePop delay={0.02} className="order-2 lg:order-1 lg:col-span-7">
          <Card variant="elevated" className="flex h-full flex-col justify-between gap-6">
            <form onSubmit={handleCreate} className="flex h-full flex-col justify-between gap-6">
              <div className="flex flex-col gap-5">
                <header className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="font-headline text-[26px] leading-[32px] text-light-primary">
                      Create a lobby
                    </h2>
                    <p className="text-[13px] font-medium text-light-on-surface-variant">
                      Set the vibe, then invite friends with the room code.
                    </p>
                  </div>
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] border border-light-secondary/30 bg-light-secondary-container text-light-on-secondary-container">
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      tune
                    </span>
                  </span>
                </header>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[13px] font-bold tracking-[0.3px] text-light-on-surface">
                    Story category
                  </span>
                  <select
                    id="lobby-category"
                    value={category}
                    onChange={(event) => setCategory(event.target.value as Category)}
                    className="w-full rounded-[14px] border-2 border-warm-brown-light bg-light-surface-container-low px-4 py-3 text-base font-medium text-light-on-surface shadow-[inset_0_2px_4px_rgba(29,28,21,0.05)] focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-secondary-container"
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
                  <p role="alert" className="text-sm font-bold text-error">
                    {createError}
                  </p>
                )}
              </div>

              <footer className="grid grid-cols-3 gap-3 border-t-2 border-light-surface-container pt-4 sm:flex sm:items-center sm:justify-end">
                <Button
                  variant="ghost"
                  onClick={() => navigateTo("/")}
                  className="col-span-1 sm:w-auto"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    arrow_back
                  </span>
                  <span>Back</span>
                </Button>

                <Button
                  type="submit"
                  variant="primary"
                  disabled={creating}
                  className="col-span-2 sm:w-auto"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    rocket_launch
                  </span>
                  <span>{creating ? "Creating…" : "Create lobby"}</span>
                </Button>
              </footer>
            </form>
          </Card>
        </ArcadePop>
      </div>
    </ArcadeScreen>
  );
}
