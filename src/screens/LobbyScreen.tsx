import { useEffect, useState } from "react";
import { useRoom } from "@/hooks/useRoom";
import { useSession } from "@/hooks/useSession";
import { navigateTo } from "@/hooks/useHashRoute";
import {
  getCurrentPlayerId,
  setCurrentPlayerId,
  leaveRoom,
  setReady,
  setTeam,
  startGame,
} from "@/services/roomService";
import { getStartBlocker } from "@/utils/lobbyRules";
import { getErrorMessage } from "@/utils/errors";
import { isValidUsername } from "@/utils/validation";
import { socket, joinSocketRoom } from "@/utils/socket";
import { RoomStatus, type Player, type Team } from "@/types/game";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import OptionGroup from "@/components/ui/OptionGroup";
import StatusCard from "@/components/layout/StatusCard";
import RoomCodeBadge from "@/components/game/RoomCodeBadge";
import TeamPanel from "@/components/game/TeamPanel";
import SyncRoomButton from "@/components/game/SyncRoomButton";
import LobbySettingsModal from "@/components/game/LobbySettingsModal";
import RoomChat from "@/components/game/RoomChat";
import Icon from "@/components/ui/Icon";
import settingsIcon from "@/assets/svgs/icon-settings.svg";
import { useAppDispatch } from "@/store";
import { clearSession } from "@/store/slices/gameSlice";
import clsx from "clsx";

type LobbyScreenProps = {
  code: string;
};

const TEAM_OPTIONS: readonly Team[] = ["artists", "guessers"];
const TEAM_LABELS: Record<Team, string> = {
  artists: "Drawer",
  guessers: "Guesser",
};

export default function LobbyScreen({ code }: LobbyScreenProps) {
  const room = useRoom(code);
  const { username } = useSession();
  const dispatch = useAppDispatch();
  const playerId = getCurrentPlayerId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const me: Player | undefined =
    room?.players?.find((player) => player.id === playerId) ||
    room?.players?.find(
      (player) =>
        Boolean(username) &&
        player.name.trim().toLowerCase() === username.trim().toLowerCase(),
    );

  // Sync player ID if matched by username or recovered from room
  useEffect(() => {
    if (me && me.id !== playerId) {
      setCurrentPlayerId(me.id);
    }
  }, [me, playerId]);

  // useEffect(() => {
  //   console.log(me);
  // }, [me]);

  // Automatically join this client's socket to the room channel for live updates
  useEffect(() => {
    if (!code) return;
    const resolvedId = me?.id || playerId;
    const numId =
      resolvedId && !isNaN(Number(resolvedId)) ? Number(resolvedId) : undefined;
    joinSocketRoom(code, numId);

    const handleConnect = () => {
      joinSocketRoom(code, numId);
    };

    socket.on("connect", handleConnect);
    return () => {
      socket.off("connect", handleConnect);
    };
  }, [code, me?.id, playerId]);

  // Everyone moves into the game once the host starts it.
  useEffect(() => {
    if (room && room.status !== RoomStatus.LOBBY) {
      navigateTo(`/game/${room.code}`);
    }
  }, [room]);

  if (room === undefined) {
    return <StatusCard title="Loading lobby…" />;
  }

  if (room === null) {
    return (
      <StatusCard
        title="Lobby not found"
        description={`No lobby is open with the code ${code}. Check the code and try again.`}
      >
        <Button onClick={() => navigateTo("/join")}>Enter a code</Button>
        <Button variant="ghost" onClick={() => navigateTo("/")}>
          Home
        </Button>
      </StatusCard>
    );
  }

  if (!me) {
    return (
      <StatusCard
        title="You're not in this lobby yet"
        description="Join with your name to take a seat."
      >
        <Button
          variant="secondary"
          onClick={() => navigateTo(`/join/${room.code}`)}
        >
          Join lobby {room.code}
        </Button>
      </StatusCard>
    );
  }

  if (!isValidUsername(username)) {
    return (
      <StatusCard
        title="Add your name first"
        description="Choose a display name on the home page."
      >
        <Button onClick={() => navigateTo("/")}>Go to home</Button>
      </StatusCard>
    );
  }

  const isHost = room.hostId === playerId;
  const startBlocker = getStartBlocker(room);
  const artists = room.players.filter((p) => p.team === "artists");
  const guessers = room.players.filter((p) => p.team === "guessers");

  const runAction = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(null);

    try {
      await action();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleLeave = async () => {
    setBusy(true);
    try {
      await leaveRoom(room.code);
      dispatch(clearSession());
    } finally {
      navigateTo("/");
    }
  };
  return (
    <div
      className={clsx("app-screen sf-waiting-room", "grid", "gap-6", "py-2", "lg:grid-cols-[minmax(0,1fr)_340px]")}
    >
      <div className="space-y-6">
        <Card className="motion-card space-y-5 border border-ink/10 shadow-[0_18px_55px_-34px_rgba(1,45,29,.24)]">
          <div
            className={clsx(
              "flex",
              "flex-col",
              "gap-3",
              "sm:flex-row",
              "sm:items-center",
              "sm:justify-between",
            )}
          >
            <RoomCodeBadge code={room.code} />
            <div className={clsx("flex", "flex-wrap", "items-center", "gap-2")}>
              <SyncRoomButton code={room.code} />
              <Button
                variant="ghost"
                className={clsx("px-3.5", "py-2", "text-sm")}
                onClick={() => setIsSettingsOpen(true)}
              >
                <Icon
                  src={settingsIcon}
                  alt=""
                  className={clsx("h-4", "w-4")}
                />
                <span>{isHost ? "Edit settings" : "Settings"}</span>
              </Button>
            </div>
          </div>

          <div
            className={clsx(
              "flex",
              "flex-wrap",
              "items-center",
              "gap-2",
              "text-sm",
              "font-semibold",
            )}
          >
            <span className={clsx("rounded-full", "bg-sun", "px-3", "py-1")}>
              {room.settings.category}
            </span>
            <span className={clsx("rounded-full", "bg-paper", "px-3", "py-1")}>
              {room.settings.difficulty}
            </span>
            <span className={clsx("rounded-full", "bg-paper", "px-3", "py-1")}>
              {room.players.length} / {room.settings.maxPlayers} players
            </span>
          </div>
        </Card>

        <Card className="motion-card space-y-4 border border-ink/10 shadow-[0_18px_55px_-34px_rgba(1,45,29,.24)]">
          <div>
            <h2 className={clsx("font-display", "text-xl", "font-semibold")}>
              Roles & Teams
            </h2>
            <p className={clsx("text-sm", "text-muted")}>
              Choose between Drawer or Guesser. Drawers draw secret scenes while
              guessers solve the comic.
            </p>
          </div>

          <div className={clsx("motion-stagger", "grid", "gap-4", "sm:grid-cols-2")} >
            <TeamPanel
              team="artists"
              players={artists}
              hostId={room.hostId}
              currentPlayerId={playerId}
            />
            <TeamPanel
              team="guessers"
              players={guessers}
              hostId={room.hostId}
              currentPlayerId={playerId}
            />
          </div>
        </Card>
      </div>

      <aside className="space-y-6">
        <Card className="space-y-5">
          <OptionGroup
            label="Your role"
            options={TEAM_OPTIONS}
            value={me.team}
            formatOption={(team) => TEAM_LABELS[team]}
            disabled={me.ready || busy}
            onChange={(team) => runAction(() => setTeam(room.code, team))}
          />
          {me.ready && (
            <p className={clsx("text-xs", "text-muted")}>
              Unready to switch your role.
            </p>
          )}

          <Button
            block
            variant={me.ready ? "secondary" : "primary"}
            disabled={busy}
            onClick={() => runAction(() => setReady(room.code))}
          >
            {me.ready ? "Ready! Tap to undo" : "I'm ready"}
          </Button>
        </Card>

        {isHost && (
          <Card className="space-y-4">
            <div>
              <h2 className={clsx("font-display", "text-xl", "font-semibold")}>
                Host controls
              </h2>
              <p className={clsx("text-sm", "text-muted")}>
                {startBlocker ?? "Everything is set. Start when you're ready."}
              </p>
            </div>

            <Button
              block
              disabled={busy || startBlocker !== null}
              onClick={() => runAction(() => startGame(room.code))}
            >
              Start game
            </Button>
          </Card>
        )}

        {error && (
          <p
            role="alert"
            className={clsx(
              "rounded-2xl",
              "bg-coral/10",
              "px-4",
              "py-3",
              "font-medium",
              "text-coral-dark",
            )}
          >
            {error}
          </p>
        )}

        <Button variant="danger" block onClick={handleLeave}>
          Leave lobby
        </Button>

        <RoomChat
          roomCode={room.code}
          roomStatus={room.status}
          currentPlayer={me}
        />
      </aside>

      <LobbySettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        roomCode={room.code}
        settings={room.settings}
        isHost={isHost}
        playerData={me}
      />
    </div>
  );
}
