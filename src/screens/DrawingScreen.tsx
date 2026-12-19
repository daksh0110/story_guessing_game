import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { AnimatePresence, motion } from "framer-motion";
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
import { ARCADE_EASE } from "@/constants/motion";
import { ArcadeScreen } from "@/components/ui/ArcadeMotion";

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
  const [mobilePanelIndex, setMobilePanelIndex] = useState(0);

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

  const clampedPanelIndex =
    artists.length > 0 ? Math.min(mobilePanelIndex, artists.length - 1) : 0;
  const activeMobileArtist = artists[clampedPanelIndex];
  const myPanelNumber = Math.max(
    1,
    artists.findIndex((a) => a.id === playerId) + 1,
  );

  return (
    <ArcadeScreen className="flex flex-1 flex-col gap-3.5 sm:gap-4">
      {/* Compact Arcade Status Bar */}
      <section className="flex flex-wrap items-center justify-between gap-2 rounded-[20px] border-2 border-warm-brown-light bg-light-surface-container-lowest px-3.5 py-2 shadow-[0_4px_0_0_#D6C5B3] sm:px-4 sm:py-2.5">
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-warm-brown-light bg-light-surface-container px-3 py-1 font-mono text-[13px] text-light-on-surface">
            {room.code} · {phaseLabel}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <CountdownTimer seconds={secondsLeft} />
          <span className="rounded-full border border-light-secondary/30 bg-light-secondary-container px-2.5 py-1 font-mono text-[12px] tabular-nums text-light-on-secondary-container sm:px-3 sm:text-[13px]">
            {submittedCount} / {artists.length}
            <span className="hidden sm:inline"> drawn</span>
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <SyncRoomButton code={room.code} compact />
          {isHost && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsSettingsOpen(true)}
              title="Room settings"
              className="rounded-[12px]"
            >
              <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                tune
              </span>
              <span className="hidden sm:inline">Settings</span>
            </Button>
          )}
          <Button
            variant="danger"
            size="sm"
            onClick={handleLeaveRoom}
            disabled={leaving}
            title="Leave game"
            className="rounded-[12px] shadow-none"
          >
            {leaving ? "Leaving…" : "Leave"}
          </Button>
        </div>
      </section>

      {/* Secret Scene / Detective Desk Banner */}
      <ScenePromptCard prompt={isArtist ? room.scenes[playerId] : undefined} />

      {isArtist ? (
        <div className="grid flex-1 grid-cols-1 items-start gap-4 lg:grid-cols-12">
          {/* Left Rail: Teammate Live Tiles */}
          <aside className="order-2 flex flex-col gap-3 lg:order-1 lg:col-span-3">
            <Card variant="elevated" className="flex flex-col gap-3 p-3.5 sm:p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-[12px] font-bold uppercase tracking-[0.6px] text-light-primary">
                  Teammates ({teammates.length})
                </h2>
                <span className="h-2.5 w-2.5 rounded-full bg-success ring-2 ring-success-container" />
              </div>

              {teammates.length === 0 ? (
                <p className="rounded-[14px] border border-light-outline-variant bg-light-surface-container-low p-3 text-[13px] font-medium text-light-on-surface-variant">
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
            </Card>
          </aside>

          {/* Center: Primary Drawing Canvas */}
          <section className="order-1 lg:order-2 lg:col-span-6">
            <Card variant="panel" className="flex flex-col gap-3 p-3.5 sm:p-4">
              <DrawingCanvas
                badgeLabel={`PANEL #${myPanelNumber}`}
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

              <footer className="flex flex-wrap items-center justify-between gap-2 px-1">
                <p className="text-[13px] font-medium text-light-on-surface-variant">
                  {room.status === RoomStatus.PLANNING
                    ? "Planning Phase: Use Team Chat to decide who draws each part before drawing unlocks!"
                    : room.status === RoomStatus.GUESSING || submitted
                      ? "Time's up! Your drawing is locked in while Guessers submit their final guess."
                      : "Draw your part of the story. Your drawing submits automatically when the timer ends."}
                </p>
                <span className="text-[11px] font-bold text-light-secondary">
                  {room.status === RoomStatus.DRAWING && !submitted
                    ? "Live sync active"
                    : ""}
                </span>
              </footer>
            </Card>
          </section>

          {/* Right Rail: Conversation */}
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
        /* Guesser View: Desktop Grid + Mobile Panel Slider */
        <section className="grid flex-1 grid-cols-1 items-start gap-4 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Card variant="elevated" className="flex flex-col gap-4">
              <p className="text-[15px] font-medium text-light-on-surface-variant">
                {room.status === RoomStatus.PLANNING
                  ? "Drawers are planning their strategy! Get ready to watch and guess."
                  : room.status === RoomStatus.GUESSING
                    ? "Time's up! Discuss in chat and click 'Submit as Final Guess' to lock in your guess."
                    : "You're guessing this round. Watch the drawings appear live, then guess the secret story."}
              </p>

              {/* Mobile Panel Slider */}
              {artists.length > 0 && activeMobileArtist && (
                <div className="flex flex-col gap-2.5 sm:hidden">
                  <div className="flex items-center justify-between px-0.5">
                    <span className="text-[13px] font-bold text-light-primary">
                      Panel {clampedPanelIndex + 1} of {artists.length}
                    </span>
                    {artists.length > 1 && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-label="Previous panel"
                          onClick={() =>
                            setMobilePanelIndex(
                              (clampedPanelIndex - 1 + artists.length) % artists.length,
                            )
                          }
                          className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] border-2 border-warm-brown-light bg-light-surface-container-lowest text-light-primary shadow-[0_2px_0_0_#D6C5B3] active:translate-y-0.5"
                        >
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                            chevron_left
                          </span>
                        </button>
                        <button
                          type="button"
                          aria-label="Next panel"
                          onClick={() =>
                            setMobilePanelIndex((clampedPanelIndex + 1) % artists.length)
                          }
                          className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] border-2 border-warm-brown-light bg-light-surface-container-lowest text-light-primary shadow-[0_2px_0_0_#D6C5B3] active:translate-y-0.5"
                        >
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                            chevron_right
                          </span>
                        </button>
                      </div>
                    )}
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeMobileArtist.id}
                      initial={{ opacity: 0, x: 12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -12 }}
                      transition={{ duration: 0.18, ease: ARCADE_EASE }}
                    >
                      <DrawingTile
                        name={`${activeMobileArtist.name} · Panel #${clampedPanelIndex + 1}`}
                        strokes={strokesFor(activeMobileArtist.id)}
                        badge={
                          room.status === RoomStatus.PLANNING
                            ? "Planning"
                            : badgeFor(activeMobileArtist.id)
                        }
                        placeholder={
                          room.status === RoomStatus.PLANNING
                            ? "Planning strategy…"
                            : "Still drawing…"
                        }
                      />
                    </motion.div>
                  </AnimatePresence>

                  {artists.length > 1 && (
                    <div className="flex items-center justify-center gap-1.5 pt-0.5" role="tablist">
                      {artists.map((artist, idx) => (
                        <button
                          key={artist.id}
                          type="button"
                          aria-label={`Panel ${idx + 1}`}
                          onClick={() => setMobilePanelIndex(idx)}
                          className={clsx(
                            "h-2 rounded-full transition-all",
                            idx === clampedPanelIndex
                              ? "w-5 bg-light-primary-container"
                              : "w-2 bg-warm-brown-light",
                          )}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Desktop / Tablet Comic Panel Grid */}
              <div className="hidden gap-4 sm:grid sm:grid-cols-2">
                {artists.map((artist) => (
                  <DrawingTile
                    key={artist.id}
                    name={artist.name}
                    strokes={strokesFor(artist.id)}
                    badge={
                      room.status === RoomStatus.PLANNING
                        ? "Planning"
                        : badgeFor(artist.id)
                    }
                    placeholder={
                      room.status === RoomStatus.PLANNING
                        ? "Planning strategy…"
                        : "Still drawing…"
                    }
                  />
                ))}
              </div>
            </Card>
          </div>

          <div className="lg:col-span-4">
            <RoomChat
              roomCode={room.code}
              roomStatus={room.status}
              currentPlayer={me}
              compact
            />
          </div>
        </section>
      )}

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
