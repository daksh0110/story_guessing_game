import { useEffect, useRef, useState } from "react";
import { RoomStatus, type Room } from "@/types/game";
import type { Stroke } from "@/types/drawing";
import {
  finishRound,
  getCurrentPlayerId,
  leaveRoom,
  submitDrawing,
} from "@/services/roomService";
import { navigateTo } from "@/hooks/useHashRoute";
import { useAppDispatch } from "@/store";
import { clearSession } from "@/store/slices/gameSlice";
import { publishDrawingEvent } from "@/services/drawingChannel";
import { useCountdown } from "@/hooks/useCountdown";
import { useDrawingStrokes } from "@/hooks/useDrawingStrokes";
import { ROUND_GRACE_MS } from "@/constants/game";
import PhaserDrawingStage from "@/components/game/PhaserDrawingStage";
import PhaserRevealBoard from "@/components/game/PhaserRevealBoard";
import CountdownTimer from "@/components/game/CountdownTimer";
import DrawingTile from "@/components/game/DrawingTile";
import ScenePromptCard from "@/components/game/ScenePromptCard";
import SyncRoomButton from "@/components/game/SyncRoomButton";
import LobbySettingsModal from "@/components/game/LobbySettingsModal";
import RoomChat from "@/components/game/RoomChat";

type DrawingScreenProps = {
  room: Room;
};

export default function DrawingScreen({ room }: DrawingScreenProps) {
  const dispatch = useAppDispatch();
  const playerId = getCurrentPlayerId();
  const isHost = room.hostId === playerId;
  const me = room.players.find((player) => player.id === playerId);
  const isArtist = me?.team === "artists";
  const submitted = room.drawings[playerId] !== undefined;

  const artists = room.players.filter((player) => player.team === "artists");
  const submittedCount = artists.filter((artist) => room.drawings[artist.id] !== undefined).length;
  const teammates = artists.filter((artist) => artist.id !== playerId);

  const secondsLeft = useCountdown(room.roundEndsAt);
  const timeUp = room.roundEndsAt !== null && secondsLeft === 0;
  const liveStrokes = useDrawingStrokes(room.code);

  const strokesRef = useRef<Stroke[]>([]);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);

  const handleLeaveRoom = async () => {
    setLeaving(true);
    try {
      await leaveRoom(room.code);
      dispatch(clearSession());
    } finally {
      navigateTo("/");
    }
  };

  // Prefer the submitted strokes. Until then, show whatever the log says so far.
  const strokesFor = (id: string): Stroke[] | undefined => {
    if (room.drawings[id]) {
      return room.drawings[id];
    }

    return liveStrokes[id]?.length ? liveStrokes[id] : undefined;
  };

  const badgeFor = (id: string): string | undefined => {
    if (room.drawings[id]) {
      return "Done";
    }

    return liveStrokes[id]?.length ? "Live" : undefined;
  };

  // Artists are submitted automatically when the phase switches to "guessing"
  // or when the timer reaches zero.
  useEffect(() => {
    if (!isArtist || submitted || room.roundEndsAt === null) {
      return;
    }

    if (room.status === RoomStatus.GUESSING || secondsLeft === 0) {
      submitDrawing(room.code, strokesRef.current).catch(() => {});
    }
  }, [isArtist, submitted, room.code, room.status, room.roundEndsAt, secondsLeft]);

  // Fallback: end the round locally only if still in drawing phase after timer + grace.
  useEffect(() => {
    if (room.roundEndsAt === null || room.status !== RoomStatus.DRAWING) {
      return;
    }

    const delay = room.roundEndsAt + ROUND_GRACE_MS + 100 - Date.now();
    const id = window.setTimeout(() => {
      finishRound(room.code).catch(() => {});
    }, Math.max(0, delay));

    return () => window.clearTimeout(id);
  }, [room.roundEndsAt, room.status, room.code]);

  const phaseLabel =
    room.status === RoomStatus.PLANNING
      ? "Planning"
      : room.status === RoomStatus.GUESSING
        ? "Guessing"
        : "Drawing";

  return (
    <div className="app-screen flex min-h-[100svh] flex-col gap-4 bg-[#0b3024] px-4 py-5 text-white sm:px-7 lg:px-10">
      {/* Compact Stage Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] border border-white/15 bg-[#164936] px-4 py-3 text-white shadow-[0_5px_0_#061d16]">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-[#F7F3EB] px-3 py-1 font-mono text-xs font-semibold text-[#414844]">
            {room.code} · {phaseLabel}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <CountdownTimer seconds={secondsLeft} />
          <span className="hidden rounded-full bg-[#D8F3DC] px-3 py-1.5 text-xs font-semibold tabular-nums text-[#006C48] sm:inline-block">
            {submittedCount} / {artists.length} drawn
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <SyncRoomButton code={room.code} compact />
          {isHost && (
            <button
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              title="Room settings"
              className="inline-flex items-center gap-1 rounded-full border border-[#C1C8C2]/70 bg-[#F7F3EB] px-3 py-1.5 text-xs font-semibold text-[#1C1C17] transition-colors hover:bg-[#F1EDE6]"
            >
              <span className="material-symbols-outlined text-sm" aria-hidden="true">
                tune
              </span>
              <span className="hidden sm:inline">Settings</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleLeaveRoom}
            disabled={leaving}
            title="Leave game"
            className="inline-flex items-center gap-1 rounded-full border border-[#C1C8C2]/70 bg-[#F7F3EB] px-3 py-1.5 text-xs font-semibold text-[#BA1A1A] transition-colors hover:bg-[#FFDAD6]/40 disabled:opacity-50"
          >
            {leaving ? "Leaving…" : "Leave"}
          </button>
        </div>
      </div>

      {/* Secret Scene Banner */}
      <ScenePromptCard prompt={isArtist ? room.scenes[playerId] : undefined} />

      {isArtist ? (
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
          {/* Left Rail: Teammate Live Tiles */}
          <aside className="order-2 flex flex-col gap-3 rounded-[28px] border-2 border-[#f5e8ce] bg-[#fff9eb] p-4 text-[#173d2c] shadow-[0_6px_0_#061d16] lg:order-1 lg:col-span-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#414844]">
                Teammates ({teammates.length})
              </h2>
              <span className="h-2 w-2 rounded-full bg-[#52B788]" />
            </div>

            {teammates.length === 0 ? (
              <p className="rounded-2xl bg-[#F7F3EB] p-3 text-xs text-[#414844]">
                You&apos;re the only artist this round.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-1">
                {teammates.map((teammate) => (
                  <DrawingTile
                    key={teammate.id}
                    name={teammate.name}
                    strokes={strokesFor(teammate.id)}
                    badge={badgeFor(teammate.id)}
                    placeholder="Still drawing…"
                  />
                ))}
              </div>
            )}
          </aside>

          {/* Center: Sketchpad & Tools */}
          <section className="order-1 flex flex-col gap-3 rounded-[28px] border border-[#C1C8C2]/60 bg-white p-4 shadow-sm lg:order-2 lg:col-span-6">
            <PhaserDrawingStage
              readOnly={submitted || timeUp || room.status !== RoomStatus.DRAWING}
              onChange={(strokes) => {
                strokesRef.current = strokes;
              }}
              onStrokeComplete={(stroke) =>
                publishDrawingEvent(room.code, { type: "drawing.stroke", stroke })
              }
              onUndo={(stroke) =>
                publishDrawingEvent(room.code, { type: "drawing.undo", strokeId: stroke.id })
              }
              onRedo={(stroke) =>
                publishDrawingEvent(room.code, { type: "drawing.stroke", stroke })
              }
              onClear={() => publishDrawingEvent(room.code, { type: "drawing.clear" })}
            />

            <p className="text-xs text-[#414844]">
              {room.status === RoomStatus.PLANNING
                ? "Planning Phase: Use Team Chat to decide who draws each part before drawing unlocks!"
                : room.status === RoomStatus.GUESSING || submitted
                  ? "Time's up! Your drawing is locked in while Guessers submit their final guess."
                  : "Draw your part of the scene. Your drawing submits automatically when the timer ends."}
            </p>
          </section>

          {/* Right: Chat */}
          <div className="order-3 lg:col-span-3">
            <RoomChat
              roomCode={room.code}
              roomStatus={room.status}
              currentPlayer={me}
              compact
            />
          </div>
        </div>
      ) : (
        <section className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
          <div className="space-y-3 rounded-[28px] border border-[#C1C8C2]/60 bg-white p-4 shadow-sm lg:col-span-8">
            <p className="text-sm text-[#414844]">
              {room.status === RoomStatus.PLANNING
                ? "Drawers are planning their strategy! Get ready to watch and guess."
                : room.status === RoomStatus.GUESSING
                  ? "Time's up! Discuss in chat and click 'Submit as Final Guess' to lock in your guess."
                  : "You're guessing this round. Watch the artists' drawings appear, then rebuild the story."}
            </p>

            <PhaserRevealBoard cards={artists.map((artist) => ({ name: artist.name, caption: badgeFor(artist.id) ?? "Live sketch in progress", strokes: strokesFor(artist.id) }))} />
            <div className="grid gap-4 sm:grid-cols-2">
              {artists.map((artist) => (
                <DrawingTile
                  key={artist.id}
                  name={artist.name}
                  strokes={strokesFor(artist.id)}
                  badge={room.status === RoomStatus.PLANNING ? "Planning" : badgeFor(artist.id)}
                  placeholder={room.status === RoomStatus.PLANNING ? "Planning strategy…" : "Still drawing…"}
                />
              ))}
            </div>
          </div>

          <aside className="lg:col-span-4">
            <RoomChat
              roomCode={room.code}
              roomStatus={room.status}
              currentPlayer={me}
              compact
            />
          </aside>
        </section>
      )}

      <LobbySettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        roomCode={room.code}
        settings={room.settings}
        isHost={isHost}
      />
    </div>
  );
}
