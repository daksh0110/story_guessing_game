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
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import DrawingCanvas from "@/components/ui/drawing/DrawingCanvas";
import CountdownTimer from "@/components/game/CountdownTimer";
import DrawingTile from "@/components/game/DrawingTile";
import ScenePromptCard from "@/components/game/ScenePromptCard";
import SyncRoomButton from "@/components/game/SyncRoomButton";
import LobbySettingsModal from "@/components/game/LobbySettingsModal";
import RoomChat from "@/components/game/RoomChat";
import Icon from "@/components/ui/Icon";
import settingsIcon from "@/assets/svgs/icon-settings.svg";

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

  return (
    <div className="app-screen sf-drawing-screen space-y-6 py-2">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-stretch">
        <ScenePromptCard prompt={isArtist ? room.scenes[playerId] : undefined} />

        <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:justify-center">
          <div className="flex flex-wrap items-center gap-2">
            <SyncRoomButton code={room.code} compact />
            {isHost && (
              <Button
                variant="ghost"
                className="px-2.5 py-1 text-xs"
                onClick={() => setIsSettingsOpen(true)}
                title="Room settings"
              >
                <Icon src={settingsIcon} alt="" className="h-3.5 w-3.5" />
                <span>Settings</span>
              </Button>
            )}
            <Button
              variant="ghost"
              className="px-2.5 py-1 text-xs text-coral-dark"
              onClick={handleLeaveRoom}
              disabled={leaving}
              title="Leave game"
            >
              {leaving ? "Leaving…" : "Leave"}
            </Button>
          </div>
          <CountdownTimer seconds={secondsLeft} />
          <p className="text-sm font-semibold text-muted">
            {submittedCount} / {artists.length} drawn
          </p>
        </div>
      </div>

      {isArtist ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <Card className="motion-card space-y-4 border border-ink/10 shadow-[0_18px_55px_-34px_rgba(1,45,29,.24)]">
            <DrawingCanvas
              readOnly={submitted || timeUp || room.status !== RoomStatus.DRAWING}
              onChange={(strokes) => {
                strokesRef.current = strokes;
              }}
              // Every action is published the moment it happens, so teammates
              // and guessers see it without waiting for "Done".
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

            <p className="text-sm text-muted">
              {room.status === RoomStatus.PLANNING
                ? "Planning Phase: Use Team Chat to decide who draws each part before drawing unlocks!"
                : room.status === RoomStatus.GUESSING || submitted
                  ? "Time's up! Your drawing is locked in while Guessers submit their final guess."
                  : "Draw your part of the scene. Your drawing submits automatically when the timer ends."}
            </p>
          </Card>

          <aside className="grid content-start grid-cols-2 gap-3 lg:grid-cols-1">
            {teammates.length === 0 && (
              <p className="col-span-full rounded-2xl bg-white p-4 text-sm text-muted">
                You're the only artist this round.
              </p>
            )}

            {teammates.map((teammate) => (
              <DrawingTile
                key={teammate.id}
                name={teammate.name}
                strokes={strokesFor(teammate.id)}
                badge={badgeFor(teammate.id)}
                placeholder="Still drawing…"
              />
            ))}

            <div className="col-span-full">
              <RoomChat
                roomCode={room.code}
                roomStatus={room.status}
                currentPlayer={me}
              />
            </div>
          </aside>
        </div>
      ) : (
        <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-4">
            <p className="text-muted">
              {room.status === RoomStatus.PLANNING
                ? "Drawers are planning their strategy! Get ready to watch and guess."
                : room.status === RoomStatus.GUESSING
                  ? "Time's up! Discuss in chat and click 'Submit as Final Guess' to lock in your guess."
                  : "You're guessing this round. Watch the artists' drawings appear, then rebuild the story."}
            </p>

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

          <aside>
            <RoomChat
              roomCode={room.code}
              roomStatus={room.status}
              currentPlayer={me}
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
