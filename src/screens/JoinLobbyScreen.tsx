import { useState, type FormEvent } from "react";
import { useSession } from "@/hooks/useSession";
import { navigateTo } from "@/hooks/useHashRoute";
import { useJoinRoomMutation } from "@/services/api/roomApi";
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
import { ROOM_CODE_LENGTH, USERNAME_MAX_LENGTH } from "@/constants/game";
import type { Team } from "@/types/game";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import TextField from "@/components/ui/TextField";
import OptionGroup from "@/components/ui/OptionGroup";

type JoinLobbyScreenProps = {
  /** Prefilled when the page is opened from an invite link. */
  initialCode?: string;
};

const ROLE_OPTIONS: readonly Team[] = ["artists", "guessers"];
const ROLE_LABELS: Record<Team, string> = { artists: "Drawer", guessers: "Guesser" };

export default function JoinLobbyScreen({
  initialCode = "",
}: JoinLobbyScreenProps) {
  const { username, setUsername } = useSession();
  const dispatch = useAppDispatch();
  const [joinRoomMutation, { isLoading: submitting }] = useJoinRoomMutation();

  const [draftName, setDraftName] = useState(username);
  const [code, setCode] = useState(initialCode);
  const [role, setRole] = useState<Team>("guessers");
  const [nameError, setNameError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    const usernameError = validateUsername(draftName);
    if (usernameError) {
      setNameError(usernameError);
      return;
    }

    if (!isValidRoomCode(code)) {
      setError(`Room codes are ${ROOM_CODE_LENGTH} characters long.`);
      return;
    }

    setNameError(null);
    setError(null);
    setUsername(draftName);

    try {
      const response = await joinRoomMutation({
        code: normalizeRoomCode(code),
        player_name: draftName.trim(),
        socket_id: getSocketId(),
        role,
      }).unwrap();

      if (response.success && response.data) {
        syncRoomFromBackend(response.data, response.data.current_player);
        dispatch(setRoom(response.data));
        joinSocketRoom(response.data.code, response.data.current_player?.id);
        navigateTo(`/lobby/${response.data.code}`);
      } else {
        setError(response.message || "Failed to join room.");
      }
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="app-screen mx-auto max-w-5xl space-y-7 py-5">
      <div>
        <p className="mb-2 text-xs font-extrabold uppercase tracking-[.2em] text-teal">Find your table</p>
        <h1 className="font-display text-3xl font-bold sm:text-4xl">
          Join a lobby
        </h1>
        <p className="text-muted">Ask the host for the room code.</p>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(280px,.8fr)]">
      <Card className="motion-card border border-ink/10 shadow-[0_18px_60px_-30px_rgba(1,45,29,.28)]">
        <form onSubmit={handleSubmit} className="space-y-6">
          <TextField
            label="Your name"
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
            labelClassName="text-white"
          />

          <TextField
            label="Room code"
            name="roomCode"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={ROOM_CODE_LENGTH}
            placeholder="ABCD"
            value={code}
            error={error}
            onChange={(event) => {
              setCode(normalizeRoomCode(event.target.value));
              setError(null);
            }}
            labelClassName="text-white"
            className="text-center font-display text-3xl font-bold uppercase tracking-[0.3em]"
          />

          <OptionGroup
            label="Preferred role"
            labelClassName="text-white"
            options={ROLE_OPTIONS}
            value={role}
            formatOption={(r) => ROLE_LABELS[r]}
            onChange={(r) => setRole(r)}
          />

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            <Button variant="ghost" onClick={() => navigateTo("/")}>
              Back
            </Button>

            <Button
              type="submit"
              variant="ghost"
              disabled={submitting}
              className="border-0 bg-[#D8F3DC] !text-[#012D1D] hover:bg-[#C4EBD0] disabled:bg-[#D8F3DC] disabled:!text-[#012D1D] disabled:opacity-100"
            >
              {submitting ? "Joining…" : "Join lobby"}
            </Button>
          </div>
        </form>
      </Card>
      <aside className="overflow-hidden rounded-[1.6rem] bg-teal p-6 text-white shadow-[0_22px_55px_-32px_rgba(1,45,29,.5)] sm:p-8">
        <div className="mb-8 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-2xl" aria-hidden="true">✦</div>
        <p className="mb-2 text-xs font-extrabold uppercase tracking-[.2em] text-sun">Ready, set, sketch</p>
        <h2 className="font-display text-3xl font-bold leading-tight">One room. A whole lot of imagination.</h2>
        <p className="mt-3 text-sm leading-6 text-white/75">Choose Drawer to help illustrate a secret story, or Guesser to figure out the sentence from the drawings.</p>
        <div className="mt-7 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white/10 p-3"><p className="font-display text-2xl font-bold text-sun">01</p><p className="mt-1 text-xs text-white/75">Draw a scene</p></div>
          <div className="rounded-2xl bg-white/10 p-3"><p className="font-display text-2xl font-bold text-sun">02</p><p className="mt-1 text-xs text-white/75">Guess the story</p></div>
        </div>
      </aside>
      </div>
    </div>
  );
}
