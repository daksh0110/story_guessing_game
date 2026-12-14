import { useState, type FormEvent } from "react";
import { useSession } from "@/hooks/useSession";
import { navigateTo } from "@/hooks/useHashRoute";
import { useCreateRoomMutation } from "@/services/api/roomApi";
import { syncRoomFromBackend } from "@/services/roomService";
import { useAppDispatch } from "@/store";
import { setRoom } from "@/store/slices/gameSlice";
import { getSocketId, joinSocketRoom } from "@/utils/socket";
import { isValidUsername } from "@/utils/validation";
import { getErrorMessage } from "@/utils/errors";
import { CATEGORIES, DIFFICULTIES, MAX_PLAYER_OPTIONS } from "@/constants/game";
import type { Category, Difficulty, Team } from "@/types/game";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import OptionGroup from "@/components/ui/OptionGroup";
import StatusCard from "@/components/layout/StatusCard";
import clsx from "clsx";

const ROLE_OPTIONS: readonly Team[] = ["artists", "guessers"];
const ROLE_LABELS: Record<Team, string> = { artists: "Drawer", guessers: "Guesser" };

export default function CreateLobbyScreen() {
  const { username } = useSession();
  const dispatch = useAppDispatch();
  const [createRoomMutation, { isLoading: submitting }] =
    useCreateRoomMutation();

  const [category, setCategory] = useState<Category>("Comedy");
  const [difficulty, setDifficulty] = useState<Difficulty>("Medium");
  const [maxPlayers, setMaxPlayers] = useState(MAX_PLAYER_OPTIONS[1]);
  const [role, setRole] = useState<Team>("artists");
  const [error, setError] = useState<string | null>(null);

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

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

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
      console.log(response);

      if (response.success && response.data) {
        syncRoomFromBackend(response.data, response.data.current_player);
        dispatch(setRoom(response.data));
        joinSocketRoom(response.data.code, response.data.current_player?.id);
        navigateTo(`/lobby/${response.data.code}`);
      } else {
        setError(response.message || "Failed to create room.");
      }
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className={clsx("app-screen", "mx-auto", "max-w-6xl", "space-y-7", "py-4")}>
      <div>
        <h1
          className={clsx(
            "font-display",
            "text-4xl",
            "font-bold",
            "sm:text-4xl",
          )}
        >
          Create a lobby
        </h1>
        <p className="mt-2 text-muted">
          Set the vibe, then invite your friends with the room code.
        </p>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,.65fr)]">
      <Card className="motion-card border border-ink/10 shadow-[0_18px_60px_-30px_rgba(1,45,29,.28)]">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label
              htmlFor="category"
              className={clsx("block", "text-sm", "font-semibold")}
            >
              Story category
            </label>
            <select
              id="category"
              value={category}
              onChange={(event) => setCategory(event.target.value as Category)}
              className={clsx(
                "w-full",
                "rounded-2xl",
                "border-2",
                "border-ink/15",
                "bg-white",
                "px-4",
                "py-3",
                "text-lg",
                "outline-none",
                "focus:border-teal",
              )}
            >
              {CATEGORIES.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <OptionGroup
            label="Difficulty"
            options={DIFFICULTIES}
            value={difficulty}
            onChange={(val) => setDifficulty(val)}
          />

          <OptionGroup
            label="Max players"
            options={MAX_PLAYER_OPTIONS}
            value={maxPlayers}
            formatOption={(num) => `${num} players`}
            onChange={(val) => setMaxPlayers(val)}
          />

          <OptionGroup
            label="Your starting role"
            options={ROLE_OPTIONS}
            value={role}
            formatOption={(r) => ROLE_LABELS[r]}
            onChange={(val) => setRole(val)}
          />

          {error && (
            <p role="alert" className={clsx("font-medium", "text-coral-dark")}>
              {error}
            </p>
          )}

          <div
            className={clsx(
              "flex",
              "flex-col-reverse",
              "gap-3",
              "sm:flex-row",
              "sm:justify-between",
            )}
          >
            <Button variant="ghost" onClick={() => navigateTo("/")}>
              Back
            </Button>

            <Button type="submit" disabled={submitting}>
              {submitting ? "Creating…" : "Create lobby"}
            </Button>
          </div>
        </form>
      </Card>
      <aside className="flex flex-col justify-between gap-6 rounded-[1.6rem] bg-teal p-6 text-white shadow-[0_22px_55px_-32px_rgba(1,45,29,.5)] sm:p-8">
        <div>
          <p className="mb-2 text-xs font-extrabold uppercase tracking-[.2em] text-sun">Already have a code?</p>
          <h2 className="font-display text-3xl font-bold leading-tight">Join your friends at the table.</h2>
          <p className="mt-3 text-sm leading-6 text-white/75">Enter the four-letter room code shared by your host and pick your role.</p>
        </div>
        <Button variant="ghost" block onClick={() => navigateTo("/join")} className="!border-white/25 !bg-white/10 !text-white hover:!bg-white/20">Join a lobby</Button>
      </aside>
      </div>
    </div>
  );
}
