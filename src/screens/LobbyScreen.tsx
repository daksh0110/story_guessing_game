import { useEffect, useState } from "react";
import clsx from "clsx";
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
import { DRAW_SECONDS_BY_DIFFICULTY } from "@/constants/game";
import { getStartBlocker } from "@/utils/lobbyRules";
import { getErrorMessage } from "@/utils/errors";
import { isValidUsername } from "@/utils/validation";
import { socket, joinSocketRoom } from "@/utils/socket";
import { RoomStatus, type Player, type Team } from "@/types/game";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import StatusCard from "@/components/layout/StatusCard";
import RoomCodeBadge from "@/components/game/RoomCodeBadge";
import TeamPanel from "@/components/game/TeamPanel";
import SyncRoomButton from "@/components/game/SyncRoomButton";
import LobbySettingsModal from "@/components/game/LobbySettingsModal";
import RoomChat from "@/components/game/RoomChat";
import { ArcadeScreen } from "@/components/ui/ArcadeMotion";
import { useAppDispatch } from "@/store";
import { clearSession } from "@/store/slices/gameSlice";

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
  const readyCount = room.players.filter((p) => p.ready).length;
  const roundSeconds = DRAW_SECONDS_BY_DIFFICULTY[room.settings.difficulty];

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
    <ArcadeScreen className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12 lg:gap-6">
      {/* Right Column on Desktop / Prioritized Top Controls on Mobile */}
      <aside className="order-1 flex flex-col gap-4 lg:order-2 lg:col-span-4">
        <RoomCodeBadge code={room.code} />

        <Card variant="elevated" className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <span className="text-[13px] font-bold text-light-on-surface">
              Your role
            </span>
            <div
              role="radiogroup"
              aria-label="Your role"
              className="grid grid-cols-2 rounded-full border-2 border-warm-brown-light bg-light-surface-container p-1"
            >
              {TEAM_OPTIONS.map((teamOption) => {
                const selected = me.team === teamOption;
                return (
                  <button
                    key={teamOption}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    disabled={me.ready || busy}
                    onClick={() => runAction(() => setTeam(room.code, teamOption))}
                    className={clsx(
                      "rounded-full py-2 text-[13px] font-bold transition",
                      selected
                        ? "bg-light-primary-container text-light-on-primary shadow-[0_2px_0_0_#002717]"
                        : "text-light-on-surface-variant hover:text-light-on-surface",
                      (me.ready || busy) && "cursor-not-allowed opacity-60",
                    )}
                  >
                    {TEAM_LABELS[teamOption]}
                  </button>
                );
              })}
            </div>
            {me.ready && (
              <p className="text-[12px] font-medium text-light-on-surface-variant">
                Unready to switch your role.
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-1">
            <Button
              block
              variant={me.ready ? "ghost" : "success"}
              disabled={busy}
              onClick={() => runAction(() => setReady(room.code))}
              className="py-3"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {me.ready ? "check_circle" : "thumb_up"}
              </span>
              <span>{me.ready ? "Ready!" : "I'm ready"}</span>
            </Button>

            {isHost && (
              <Button
                block
                variant="primary"
                disabled={busy || startBlocker !== null}
                onClick={() => runAction(() => startGame(room.code))}
                className="py-3"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  play_arrow
                </span>
                <span className="sm:hidden">Start</span>
                <span className="hidden sm:inline">Start round now</span>
              </Button>
            )}
          </div>

          {isHost && (
            <p className="border-t-2 border-light-surface-container pt-2 text-center text-[13px] font-medium text-light-on-surface-variant">
              {startBlocker ?? "Everything is set. Start when you're ready."}
            </p>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-[14px] border border-error/30 bg-error-container px-3.5 py-2 text-[13px] font-bold text-on-error-container"
            >
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={handleLeave}
            disabled={busy}
            className="w-full rounded-full py-1.5 text-center text-[13px] font-bold text-error transition-colors hover:bg-error-container/50 hover:underline disabled:opacity-50"
          >
            Leave lobby
          </button>
        </Card>
      </aside>

      {/* Left Column on Desktop: Roles & Teams + Conversation */}
      <div className="order-2 flex flex-col gap-5 lg:order-1 lg:col-span-8">
        <Card variant="elevated" className="flex flex-col gap-4">
          <header className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-headline text-[24px] leading-[30px] text-light-primary sm:text-[26px]">
                  Roles &amp; Teams
                </h1>
                <span className="rounded-[10px] border border-light-outline-variant bg-light-surface-container px-2.5 py-0.5 font-mono text-[13px] text-light-on-surface-variant">
                  {artists.length === guessers.length && artists.length > 0
                    ? "Balanced teams"
                    : `${artists.length}D · ${guessers.length}G`}
                </span>
              </div>
              <p className="text-[13px] font-medium text-light-on-surface-variant">
                Drawers split one secret story together while Guessers figure out the sentence.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <SyncRoomButton code={room.code} compact />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsSettingsOpen(true)}
                className="shadow-[0_2px_0_0_#D6C5B3]"
              >
                <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                  tune
                </span>
                <span className="hidden sm:inline">
                  {isHost ? "Edit settings" : "Settings"}
                </span>
              </Button>
            </div>
          </header>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-warm-brown/30 bg-accent-container px-3 py-1 text-[11px] font-bold text-on-accent-container">
              {room.settings.category}
            </span>
            <span className="rounded-full border border-light-primary bg-light-primary-container px-3 py-1 font-mono text-[12px] text-light-on-primary">
              {room.settings.difficulty} · {roundSeconds}s
            </span>
            <span className="rounded-full border border-light-secondary/30 bg-light-secondary-container px-3 py-1 font-mono text-[12px] text-light-on-secondary-container">
              {room.players.length} / {room.settings.maxPlayers} players
            </span>
            <span className="rounded-full border border-light-outline-variant bg-light-surface-container px-3 py-1 font-mono text-[12px] text-light-on-surface-variant">
              {readyCount} of {room.players.length} ready
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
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

        <RoomChat
          roomCode={room.code}
          roomStatus={room.status}
          currentPlayer={me}
          compact
        />
      </div>

      <LobbySettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        roomCode={room.code}
        settings={room.settings}
        isHost={isHost}
        playerData={me}
      />
    </ArcadeScreen>
  );
}
