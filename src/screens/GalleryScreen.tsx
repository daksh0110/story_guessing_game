import { useCallback, useState } from "react";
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
import Icon from "@/components/ui/Icon";
import settingsIcon from "@/assets/svgs/icon-settings.svg";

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
    <div className="app-screen sf-results-screen grid min-w-0 items-start gap-3 py-1 sm:gap-5 sm:py-1 lg:grid-cols-[minmax(0,1fr)_340px]">
      <Card className="relative min-w-0 overflow-hidden border-0 !rounded-2xl !bg-ink !p-3 !text-white shadow-[0_14px_40px_-30px_rgba(25,35,31,.5)] sm:!rounded-[1.65rem] sm:!p-4 lg:col-span-2">
        <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
          <div>
            <p className="mb-0.5 text-[9px] font-bold uppercase tracking-[.18em] text-sun">Round complete · Story revealed</p><h1 className="font-display text-lg font-bold leading-tight tracking-tight sm:text-xl">The comic is in!</h1>
            <p className="mt-0.5 max-w-xl text-[10px] leading-4 text-white/65 sm:text-[11px] sm:leading-4">
              Every scene card is revealed. Tap a drawing to see it up close, then compare
              it with the story you guessed.
            </p>
          </div>

          <div className="grid w-full grid-cols-2 gap-2 sm:w-auto sm:flex sm:shrink-0 sm:flex-wrap sm:items-center sm:gap-1.5">
            <SyncRoomButton code={room.code} compact className="w-full whitespace-nowrap !px-2 !py-2 text-xs sm:w-auto" />
            <Button
              variant="ghost"
              className="w-full whitespace-nowrap !px-2 !py-2 text-xs sm:w-auto sm:px-2.5 sm:py-1.5 sm:text-[11px]"
              onClick={() => setIsSettingsOpen(true)}
            >
              <Icon src={settingsIcon} alt="" className="h-4 w-4" />
              <span>{isHost ? "Lobby settings" : "Settings"}</span>
            </Button>
          </div>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-1 text-[9px] font-semibold sm:gap-1.5 sm:text-[11px]">
          <span className="rounded-full bg-sun px-2.5 py-0.5">{room.settings.category}</span>
          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-white">{room.settings.difficulty}</span>
          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-white">
            {room.players.length} / {room.settings.maxPlayers} players
          </span>
        </div>
      </Card>

      <div className="min-w-0 space-y-2.5 sm:space-y-3">
      {(room.sentence || (room.guesses && room.guesses.length > 0)) && (
        <Card className="min-w-0 space-y-2 !rounded-2xl !p-3 sm:!rounded-[1.65rem] sm:!p-4">
          <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
            {room.sentence && (
              <div className="min-w-0 flex-1">
                <p className="text-[9px] font-semibold uppercase tracking-wide text-muted">
                  The Secret Story
                </p>
                <p className="break-words font-display text-sm font-bold leading-snug text-ink sm:text-base">
                  “{room.sentence}”
                </p>
              </div>
            )}

            {typeof room.teamScore === "number" && (
              <div className="shrink-0 rounded-lg bg-sun px-2 py-1 text-center sm:px-2.5">
                <p className="text-[9px] font-semibold uppercase tracking-wide text-ink/70">
                  Team Average
                </p>
                <p className="font-display text-lg font-bold leading-5 text-ink">
                  {Math.round(room.teamScore)}%
                </p>
              </div>
            )}
          </div>

          {room.guesses && room.guesses.length > 0 && (
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                Submitted Guesses
              </p>
              <ul className="space-y-1">
                {room.guesses.map((g) => (
                  <li
                    key={g.player_id}
                    className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1 rounded-lg bg-paper px-2 py-1.5 text-[10px] sm:gap-x-2 sm:px-2.5 sm:text-xs"
                  >
                    <span className="max-w-[35%] shrink-0 truncate font-semibold text-ink">{g.name}:</span>
                    <span className="min-w-0 flex-1 break-words text-ink">
                      {g.guess ? `“${g.guess}”` : <em className="text-muted">No guess submitted</em>}
                    </span>
                    {typeof g.score === "number" && (
                      <span className="rounded-full bg-teal/15 px-2.5 py-0.5 text-xs font-bold text-teal-dark">
                        {Math.round(g.score)}%
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      )}

      {(room.playerScores || (room.roundHistory && room.roundHistory.length > 0)) && (
        <Card className="grid min-w-0 gap-2.5 !rounded-2xl !p-3 sm:!rounded-[1.65rem] sm:!gap-3 sm:!p-4 md:grid-cols-2">
          {room.playerScores && (
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                Scoreboard
              </p>
              <ul className="space-y-1">
                {[...room.players]
                  .sort(
                    (a, b) =>
                      (room.playerScores?.[b.id] ?? 0) -
                      (room.playerScores?.[a.id] ?? 0),
                  )
                  .map((p, index) => (
                    <li
                      key={p.id}
                      className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1 rounded-lg bg-paper px-2 py-1.5 text-[10px] sm:flex-nowrap sm:px-2.5 sm:text-xs"
                    >
                      <span className="flex min-w-0 flex-1 items-center gap-1.5 font-semibold text-ink sm:gap-2">
                        <span className="text-xs text-muted">#{index + 1}</span>
                        <span className="min-w-0 truncate">{p.name}</span>
                        <span className="shrink-0 rounded-full bg-ink/5 px-1.5 py-0.5 text-[9px] font-medium text-muted sm:px-2 sm:text-[11px]">
                          {p.team === "artists" ? "Drawer" : "Guesser"}
                        </span>
                      </span>
                      <span className="shrink-0 font-display font-bold text-ink">
                        {room.playerScores?.[p.id] ?? 0} pts
                      </span>
                    </li>
                  ))}
              </ul>
            </div>
          )}

          {room.roundHistory && room.roundHistory.length > 0 && (
            <div className="min-w-0 space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                Round History
              </p>
              <ul className="space-y-1">
                {room.roundHistory.map((r) => (
                  <li
                    key={r.round_number}
                    className="flex min-w-0 items-center justify-between gap-1.5 rounded-lg bg-paper px-2 py-1 text-[10px] sm:gap-2 sm:px-2.5 sm:text-xs"
                  >
                    <span className="shrink-0 font-semibold text-ink">
                      Round {r.round_number}
                    </span>
                    <span className="flex-1 truncate text-xs text-muted">
                      “{r.sentence}”
                    </span>
                    <span className="shrink-0 rounded-full bg-sun px-2 py-0.5 text-[10px] font-bold text-ink sm:px-2.5 sm:text-xs">
                      {Math.round(r.team_score)}%
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      )}

      <section className="motion-stagger grid min-w-0 grid-cols-2 gap-2 sm:gap-3 xl:grid-cols-2">
        {artists.map((artist) => {
          const strokes = room.drawings[artist.id];
          const caption = room.scenes[artist.id];

          return (
            <DrawingTile
              key={artist.id}
              name={artist.name}
              strokes={strokes}
              caption={caption}
              placeholder="No drawing was submitted"
              onOpen={strokes ? () => setFocused({ name: artist.name, strokes, caption }) : undefined}
            />
          );
        })}
      </section>

      <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-between">
        {error ? (
          <p role="alert" className="font-medium text-coral-dark">
            {error}
          </p>
        ) : (
          <p className="text-xs text-muted sm:text-sm">
            {isHost
              ? "Start another round whenever your group is ready."
              : "Waiting for the host to start another round."}
          </p>
        )}

        <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap sm:items-center sm:gap-2">
          <Button
            variant="ghost"
            onClick={async () => {
              await leaveRoom(room.code);
              dispatch(clearSession());
              navigateTo("/");
            }}
          >
            Leave room
          </Button>

          {isHost && (
            <>
              <Button variant="ghost" onClick={() => setIsSettingsOpen(true)}>
                Change lobby settings
              </Button>
              <Button onClick={playAgain} disabled={busy}>
                Play another round
              </Button>
            </>
          )}
        </div>
      </div>

      </div>

      <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
        <RoomChat
          roomCode={room.code}
          roomStatus={room.status}
          currentPlayer={me}
          compact
        />
      </aside>

      <DrawingLightbox drawing={focused} onClose={closeLightbox} />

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
