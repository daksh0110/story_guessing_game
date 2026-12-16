import { useCallback, useState } from "react";
import clsx from "clsx";
import type { Room } from "@/types/game";
import { getCurrentPlayerId, startGame, leaveRoom } from "@/services/roomService";
import { navigateTo } from "@/hooks/useHashRoute";
import { useAppDispatch } from "@/store";
import { clearSession } from "@/store/slices/gameSlice";
import { getErrorMessage } from "@/utils/errors";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import DrawingLightbox, { type LightboxDrawing } from "@/components/game/DrawingLightbox";
import DrawingTile from "@/components/game/DrawingTile";
import SyncRoomButton from "@/components/game/SyncRoomButton";
import LobbySettingsModal from "@/components/game/LobbySettingsModal";
import RoomChat from "@/components/game/RoomChat";
import { ArcadePop, ArcadeScreen } from "@/components/ui/ArcadeMotion";

type GalleryScreenProps = {
  room: Room;
};

export default function GalleryScreen({ room }: GalleryScreenProps) {
  const dispatch = useAppDispatch();
  const playerId = getCurrentPlayerId();
  const isHost = room.hostId === playerId;
  const me = room.players.find((player) => player.id === playerId);
  const artists = room.players.filter((player) => player.team === "artists");
  const [focused, setFocused] = useState<LightboxDrawing | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const closeLightbox = useCallback(() => setFocused(null), []);

  const playAgain = async () => {
    setBusy(true);
    setError(null);

    try {
      await startGame(room.code);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ArcadeScreen className="flex flex-col gap-4 sm:gap-5">
      {/* Dark Green Round Complete Hero Banner */}
      <ArcadePop>
        <Card
          variant="cabinet"
          className="flex flex-col justify-between gap-4 md:flex-row md:items-center"
        >
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.8px] text-accent">
                Round complete · Story revealed
              </span>
              <span className="rounded-full border border-light-on-primary-container/25 bg-light-secondary/50 px-2.5 py-0.5 text-[11px] font-bold text-light-on-primary">
                {room.settings.category} · {room.settings.difficulty}
              </span>
            </div>
            <h1 className="font-headline text-[28px] leading-[32px] text-light-on-primary md:text-[34px] md:leading-[40px]">
              The comic is in!
            </h1>
            <p className="text-[13px] font-medium text-light-on-primary-container">
              {isHost
                ? "Tap any drawing to inspect, or start the next round when ready."
                : "Tap any drawing to inspect. Waiting for the host to start the next round."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <SyncRoomButton code={room.code} variant="cabinet" />
            <Button
              variant="surface"
              size="sm"
              className="px-4 py-2"
              onClick={async () => {
                await leaveRoom(room.code);
                dispatch(clearSession());
                navigateTo("/");
              }}
            >
              <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                arrow_back
              </span>
              <span>Leave room</span>
            </Button>

            {isHost && (
              <>
                <Button
                  variant="mint"
                  size="sm"
                  className="px-4 py-2"
                  onClick={() => setIsSettingsOpen(true)}
                >
                  Change settings
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  className="px-4 py-2"
                  onClick={playAgain}
                  disabled={busy}
                >
                  <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                    replay
                  </span>
                  <span>{busy ? "Starting…" : "Play another round"}</span>
                </Button>
              </>
            )}
          </div>
        </Card>
      </ArcadePop>

      {error && (
        <p
          role="alert"
          className="rounded-[14px] border border-error/30 bg-error-container px-4 py-2.5 text-[13px] font-bold text-on-error-container"
        >
          {error}
        </p>
      )}

      {/* Upper Compact Row: Secret Story + Scoreboard */}
      {(room.sentence ||
        (room.guesses && room.guesses.length > 0) ||
        room.playerScores ||
        (room.roundHistory && room.roundHistory.length > 0)) && (
        <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
          {(room.sentence || (room.guesses && room.guesses.length > 0)) && (
            <ArcadePop delay={0.05} className="lg:col-span-7">
              <Card variant="elevated" className="flex h-full flex-col justify-between gap-4">
                <div className="flex items-start justify-between gap-4">
                  {room.sentence && (
                    <div className="min-w-0 flex-1">
                      <span className="text-[11px] font-bold uppercase tracking-[0.6px] text-light-on-surface-variant">
                        The secret story
                      </span>
                      <h2 className="mt-1 font-headline text-[24px] leading-snug text-light-primary sm:text-[26px]">
                        “{room.sentence}”
                      </h2>
                    </div>
                  )}
                  {typeof room.teamScore === "number" && (
                    <div className="shrink-0 rounded-[14px] border-2 border-light-secondary/30 bg-light-secondary-container px-4 py-2 text-center text-light-on-secondary-container">
                      <span className="block text-[11px] font-bold uppercase tracking-[0.5px]">
                        Match
                      </span>
                      <span className="font-mono text-[18px] tabular-nums">
                        {Math.round(room.teamScore)}%
                      </span>
                    </div>
                  )}
                </div>

                {room.guesses && room.guesses.length > 0 && (
                  <div className="flex flex-col gap-2 border-t-2 border-light-surface-container pt-3">
                    <span className="text-[11px] font-bold uppercase tracking-[0.6px] text-light-on-surface-variant">
                      Submitted guesses
                    </span>
                    <ul className="flex flex-col gap-2">
                      {room.guesses.map((g) => (
                        <li
                          key={g.player_id}
                          className="flex items-center justify-between gap-2 rounded-[14px] border border-warm-brown-light bg-light-surface-container-low px-3.5 py-2.5 text-[15px]"
                        >
                          <span className="min-w-0 flex-1 break-words font-medium text-light-on-surface">
                            <strong className="font-bold text-light-primary">
                              {g.name}:
                            </strong>{" "}
                            {g.guess ? (
                              `“${g.guess}”`
                            ) : (
                              <em className="text-light-on-surface-variant">
                                No guess submitted
                              </em>
                            )}
                          </span>
                          {typeof g.score === "number" && (
                            <span className="shrink-0 rounded-full bg-light-secondary-container px-2.5 py-0.5 font-mono text-[13px] tabular-nums text-light-on-secondary-container">
                              {Math.round(g.score)}%
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </Card>
            </ArcadePop>
          )}

          {(room.playerScores || (room.roundHistory && room.roundHistory.length > 0)) && (
            <ArcadePop delay={0.1} className="lg:col-span-5">
              <Card variant="elevated" className="flex h-full flex-col gap-4">
                {room.playerScores && (
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <h2 className="text-[11px] font-bold uppercase tracking-[0.6px] text-light-on-surface-variant">
                        Round scoreboard
                      </h2>
                      <span className="text-[11px] font-bold text-light-secondary">
                        {room.players.length} players
                      </span>
                    </div>
                    <ul className="flex flex-col gap-1.5">
                      {[...room.players]
                        .sort(
                          (a, b) =>
                            (room.playerScores?.[b.id] ?? 0) -
                            (room.playerScores?.[a.id] ?? 0),
                        )
                        .map((p, index) => (
                          <li
                            key={p.id}
                            className={clsx(
                              "flex items-center justify-between rounded-[14px] border px-3 py-2 text-[13px]",
                              index === 0
                                ? "border-warm-brown/35 bg-accent-container/70"
                                : "border-light-outline-variant bg-light-surface-container-low",
                            )}
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              <span
                                className={clsx(
                                  "w-5 font-mono text-[13px]",
                                  index === 0
                                    ? "text-on-accent-container"
                                    : "text-light-on-surface-variant",
                                )}
                              >
                                #{index + 1}
                              </span>
                              <span className="truncate font-bold text-light-on-surface">
                                {p.name}
                              </span>
                              <span className="shrink-0 font-medium text-light-on-surface-variant">
                                · {p.team === "artists" ? "Drawer" : "Guesser"}
                              </span>
                            </div>
                            <span className="shrink-0 font-mono text-[13px] tabular-nums text-light-primary">
                              {room.playerScores?.[p.id] ?? 0} pts
                            </span>
                          </li>
                        ))}
                    </ul>
                  </div>
                )}

                {room.roundHistory && room.roundHistory.length > 0 && (
                  <div className="flex flex-col gap-2 border-t-2 border-light-surface-container pt-3">
                    <h2 className="text-[11px] font-bold uppercase tracking-[0.6px] text-light-on-surface-variant">
                      Round history
                    </h2>
                    <ul className="flex flex-col gap-1.5">
                      {room.roundHistory.map((r) => (
                        <li
                          key={r.round_number}
                          className="flex items-center justify-between gap-2 rounded-[14px] border border-warm-brown-light bg-light-surface-container-low px-3 py-2 text-[13px]"
                        >
                          <span className="shrink-0 font-bold text-light-primary">
                            Round {r.round_number}
                          </span>
                          <span className="min-w-0 flex-1 truncate font-medium text-light-on-surface-variant">
                            “{r.sentence}”
                          </span>
                          <span className="shrink-0 rounded-full bg-accent-container px-2.5 py-0.5 font-mono text-[12px] tabular-nums text-on-accent-container">
                            {Math.round(r.team_score)}%
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </Card>
            </ArcadePop>
          )}
        </div>
      )}

      {/* Lower Compact Row: Revealed Comic Panels + Conversation */}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        <section className="lg:col-span-7">
          <Card variant="elevated" className="flex flex-col gap-3.5">
            <header className="flex items-center justify-between gap-2">
              <h2 className="font-title text-[18px] font-bold text-light-primary sm:text-[20px]">
                Revealed Comic Panels
              </h2>
              <span className="text-[13px] font-medium text-light-on-surface-variant">
                Tap any frame to inspect
              </span>
            </header>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {artists.map((artist, idx) => {
                const strokes = room.drawings[artist.id];
                const caption = room.scenes[artist.id];

                return (
                  <DrawingTile
                    key={artist.id}
                    name={artist.name}
                    strokes={strokes}
                    caption={caption}
                    badge={`Panel #${idx + 1}`}
                    placeholder="No drawing was submitted"
                    onOpen={
                      strokes
                        ? () => setFocused({ name: artist.name, strokes, caption })
                        : undefined
                    }
                  />
                );
              })}
            </div>
          </Card>
        </section>

        <aside className="lg:col-span-5 lg:sticky lg:top-20">
          <RoomChat
            roomCode={room.code}
            roomStatus={room.status}
            currentPlayer={me}
            compact
          />
        </aside>
      </div>

      <DrawingLightbox drawing={focused} onClose={closeLightbox} />

      <LobbySettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        roomCode={room.code}
        settings={room.settings}
        isHost={isHost}
      />
    </ArcadeScreen>
  );
}
