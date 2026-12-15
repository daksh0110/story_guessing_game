import { useEffect, useState } from "react";
import PhaserSceneBanner from "@/components/game/PhaserSceneBanner";
import PhaserLobbyStage from "@/components/game/PhaserLobbyStage";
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
import StatusCard from "@/components/layout/StatusCard";
import RoomCodeBadge from "@/components/game/RoomCodeBadge";
import TeamPanel from "@/components/game/TeamPanel";
import SyncRoomButton from "@/components/game/SyncRoomButton";
import LobbySettingsModal from "@/components/game/LobbySettingsModal";
import RoomChat from "@/components/game/RoomChat";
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
    <div className="app-screen mx-auto grid min-h-[100svh] w-full max-w-[1440px] grid-cols-1 items-start gap-4 bg-[#0b3024] px-4 py-5 text-white sm:px-7 lg:grid-cols-12 lg:px-10">
      <div className="lg:col-span-12"><PhaserSceneBanner variant="lobby" title="The party is gathering!" subtitle="Pick your role, get your teammates ready, and launch the next story." detail="WAITING ROOM · LIVE PLAYERS" /></div>
      <div className="lg:col-span-12"><PhaserLobbyStage players={room.players} readyCount={readyCount} capacity={room.settings.maxPlayers} roomCode={room.code} /></div>
      {/* Left 8 Cols: Roles & Teams + Conversation */}
      <div className="flex flex-col gap-4 lg:col-span-8">
        <section className="flex flex-col gap-3 rounded-[22px] border border-[#C1C8C2]/60 bg-white p-4 shadow-sm sm:p-5">
          <header className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-xl font-semibold text-[#012D1D]">
                  Roles &amp; Teams
                </h1>
                <span className="rounded-full bg-[#F7F3EB] px-2.5 py-0.5 text-[11px] font-semibold text-[#414844]">
                  {artists.length === guessers.length && artists.length > 0
                    ? "Balanced teams"
                    : `${artists.length}D · ${guessers.length}G`}
                </span>
              </div>
              <p className="text-xs text-[#414844]">
                Drawers sketch secret scenes blind while Guessers solve the comic.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <SyncRoomButton code={room.code} compact />
              <button
                type="button"
                onClick={() => setIsSettingsOpen(true)}
                className="inline-flex items-center gap-1 rounded-full border border-[#C1C8C2]/70 bg-[#F7F3EB] px-3 py-1.5 text-xs font-semibold text-[#1C1C17] transition-colors hover:bg-[#F1EDE6]"
              >
                <span className="material-symbols-outlined text-sm" aria-hidden="true">
                  tune
                </span>
                <span className="hidden sm:inline">
                  {isHost ? "Edit settings" : "Settings"}
                </span>
              </button>
            </div>
          </header>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-[#FFF1D6] px-2.5 py-1 text-[11px] font-semibold text-[#4F0E00]">
              {room.settings.category}
            </span>
            <span className="rounded-full bg-[#012D1D] px-2.5 py-1 text-[11px] font-semibold text-white">
              {room.settings.difficulty} · {roundSeconds}s
            </span>
            <span className="rounded-full bg-[#D8F3DC] px-2.5 py-1 text-[11px] font-semibold text-[#006C48]">
              {room.players.length} / {room.settings.maxPlayers} players
            </span>
            <span className="rounded-full bg-[#F7F3EB] px-2.5 py-1 text-[11px] font-semibold text-[#414844]">
              {readyCount} of {room.players.length} ready
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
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
        </section>

        <RoomChat
          roomCode={room.code}
          roomStatus={room.status}
          currentPlayer={me}
          compact
        />
      </div>

      {/* Right 4 Cols: Green Invite Card + Role/Ready Card */}
      <aside className="flex flex-col gap-3 lg:col-span-4">
        <RoomCodeBadge code={room.code} />

        <article className="flex flex-col gap-3 rounded-[22px] border border-[#C1C8C2]/60 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-[#1C1C17]">Your role</span>
            <div
              role="radiogroup"
              aria-label="Your role"
              className="grid grid-cols-2 gap-1 rounded-full border border-[#C1C8C2]/60 bg-[#F7F3EB] p-1"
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
                      "rounded-full px-4 py-2 text-xs font-semibold transition",
                      selected
                        ? "bg-[#012D1D] text-white shadow-sm"
                        : "text-[#414844] hover:text-[#012D1D]",
                      (me.ready || busy) && "cursor-not-allowed opacity-60",
                    )}
                  >
                    {TEAM_LABELS[teamOption]}
                  </button>
                );
              })}
            </div>
            {me.ready && (
              <p className="text-xs text-[#414844]">
                Unready to switch your role.
              </p>
            )}
          </div>

          <Button
            block
            variant={me.ready ? "ghost" : "secondary"}
            disabled={busy}
            onClick={() => runAction(() => setReady(room.code))}
            className="py-2.5"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              {me.ready ? "check_circle" : "thumb_up"}
            </span>
            <span>{me.ready ? "Ready! Tap to undo" : "I'm ready"}</span>
          </Button>

          {isHost && (
            <div className="flex flex-col gap-2 border-t border-[#C1C8C2]/40 pt-3">
              <p className="text-xs text-[#414844]">
                {startBlocker ?? "Everything is set. Start when you're ready."}
              </p>
              <Button
                block
                disabled={busy || startBlocker !== null}
                onClick={() => runAction(() => startGame(room.code))}
                className="py-3"
              >
                <span className="material-symbols-outlined text-base" aria-hidden="true">
                  play_arrow
                </span>
                <span>Start round now</span>
              </Button>
            </div>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-2xl bg-[#FFDAD6] px-4 py-2 text-xs font-semibold text-[#93000A]"
            >
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={handleLeave}
            disabled={busy}
            className="w-full rounded-full py-1.5 text-xs font-semibold text-[#BA1A1A] transition-colors hover:bg-[#FFDAD6]/40 disabled:opacity-50"
          >
            Leave lobby
          </button>
        </article>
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
