import { useCallback, useState } from "react";
import clsx from "clsx";
import type { Room } from "@/types/game";
import { getCurrentPlayerId, startGame, leaveRoom } from "@/services/roomService";
import { navigateTo } from "@/hooks/useHashRoute";
import { useAppDispatch } from "@/store";
import { clearSession } from "@/store/slices/gameSlice";
import { getErrorMessage } from "@/utils/errors";
import DrawingLightbox, { type LightboxDrawing } from "@/components/game/DrawingLightbox";
import DrawingTile from "@/components/game/DrawingTile";
import SyncRoomButton from "@/components/game/SyncRoomButton";
import LobbySettingsModal from "@/components/game/LobbySettingsModal";
import RoomChat from "@/components/game/RoomChat";
import PhaserSceneBanner from "@/components/game/PhaserSceneBanner";
import PhaserRevealBoard from "@/components/game/PhaserRevealBoard";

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
    <div className="app-screen flex min-h-[100svh] flex-col gap-4 bg-[#0b3024] px-4 py-5 text-white sm:px-7 lg:px-10">
      <PhaserSceneBanner variant="reveal" title="The comic is in!" subtitle="The secret scenes are revealed. See how close the team got to the original story." detail="ROUND COMPLETE · STORY REVEALED" />
      {/* Compact Forest Green Reveal Banner */}
      <section className="flex flex-col justify-between gap-4 rounded-[28px] bg-[#012D1D] px-6 py-5 text-white shadow-sm md:flex-row md:items-center">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#F4A261]">
              Round complete · Story revealed
            </span>
            <span className="rounded-full bg-[#1B4332] px-2.5 py-0.5 text-[11px] font-semibold text-[#D8F3DC]">
              {room.settings.category} · {room.settings.difficulty}
            </span>
          </div>
          <h1 className="font-display text-2xl font-semibold text-white">
            The comic is in!
          </h1>
          <p className="text-xs text-[#86AF99]">
            {isHost
              ? "Tap any drawing to inspect, or start the next round when ready."
              : "Tap any drawing to inspect. Waiting for the host to start the next round."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SyncRoomButton
            code={room.code}
            compact
            className="!border-[#52B788]/30 !bg-[#1B4332] !text-white hover:!bg-[#1B4332]/80"
          />
          {isHost && (
            <button
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#52B788]/30 bg-[#1B4332] px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
            >
              <span className="material-symbols-outlined text-sm" aria-hidden="true">
                tune
              </span>
              <span>Settings</span>
            </button>
          )}
          <button
            type="button"
            onClick={async () => {
              await leaveRoom(room.code);
              dispatch(clearSession());
              navigateTo("/");
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#52B788]/30 bg-[#1B4332] px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
          >
            <span className="material-symbols-outlined text-sm" aria-hidden="true">
              arrow_back
            </span>
            <span>Leave room</span>
          </button>
          {isHost && (
            <button
              type="button"
              onClick={playAgain}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#C23E2D] px-5 py-2 text-xs font-semibold text-white shadow-sm transition-opacity hover:opacity-95 disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-sm" aria-hidden="true">
                replay
              </span>
              <span>{busy ? "Starting…" : "Play next round"}</span>
            </button>
          )}
        </div>
      </section>

      {error && (
        <p role="alert" className="rounded-2xl bg-[#FFDAD6] px-4 py-2.5 text-xs font-semibold text-[#93000A]">
          {error}
        </p>
      )}

      {/* Bento Summary Row: Secret Story & Guesses (7) + Scoreboard (5) */}
      {(room.sentence ||
        (room.guesses && room.guesses.length > 0) ||
        room.playerScores ||
        (room.roundHistory && room.roundHistory.length > 0)) && (
        <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
          {(room.sentence || (room.guesses && room.guesses.length > 0)) && (
            <section className="flex flex-col justify-between gap-3 rounded-[28px] border-2 border-[#f5e8ce] bg-[#fff9eb] p-5 text-[#173d2c] shadow-[0_6px_0_#061d16] lg:col-span-7">
              <div className="flex items-start justify-between gap-4">
                {room.sentence && (
                  <div className="min-w-0 flex-1">
                    <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#414844]">
                      The secret story
                    </span>
                    <p className="mt-1 font-display text-lg font-semibold leading-snug text-[#012D1D] sm:text-xl">
                      “{room.sentence}”
                    </p>
                  </div>
                )}
                {typeof room.teamScore === "number" && (
                  <div className="shrink-0 rounded-[16px] border border-[#52B788]/40 bg-[#D8F3DC] px-3.5 py-2 text-center">
                    <span className="block text-[11px] font-bold uppercase tracking-[0.06em] text-[#006C48]">
                      Match
                    </span>
                    <span className="font-mono text-base font-semibold tabular-nums text-[#012D1D]">
                      {Math.round(room.teamScore)}%
                    </span>
                  </div>
                )}
              </div>

              {room.guesses && room.guesses.length > 0 && (
                <div className="flex flex-col gap-1.5 border-t border-[#C1C8C2]/40 pt-3">
                  <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#414844]">
                    Submitted guesses
                  </span>
                  <ul className="flex flex-col gap-1.5">
                    {room.guesses.map((g) => (
                      <li
                        key={g.player_id}
                        className="flex items-center justify-between gap-2 rounded-xl bg-[#F7F3EB] px-3 py-2 text-sm"
                      >
                        <span className="min-w-0 flex-1 break-words text-[#1C1C17]">
                          <strong className="text-[#012D1D]">{g.name}:</strong>{" "}
                          {g.guess ? `“${g.guess}”` : <em className="text-[#414844]">No guess submitted</em>}
                        </span>
                        {typeof g.score === "number" && (
                          <span className="shrink-0 rounded-full bg-[#D8F3DC] px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums text-[#006C48]">
                            {Math.round(g.score)}%
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}

          {(room.playerScores || (room.roundHistory && room.roundHistory.length > 0)) && (
            <section className="flex flex-col gap-3 rounded-[28px] border border-[#C1C8C2]/60 bg-white p-5 shadow-sm lg:col-span-5">
              {room.playerScores && (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <h2 className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#414844]">
                      Round scoreboard
                    </h2>
                    <span className="text-xs font-medium text-[#006C48]">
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
                            "flex items-center justify-between rounded-xl px-3 py-2 text-xs",
                            index === 0
                              ? "border border-[#F4A261]/40 bg-[#FFF1D6]/60"
                              : "bg-[#F7F3EB]",
                          )}
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <span
                              className={clsx(
                                "w-5 font-mono font-semibold",
                                index === 0 ? "text-[#4F0E00]" : "text-[#414844]",
                              )}
                            >
                              #{index + 1}
                            </span>
                            <span className="truncate font-semibold text-[#1C1C17]">
                              {p.name}
                            </span>
                            <span className="shrink-0 text-[#414844]">
                              · {p.team === "artists" ? "Drawer" : "Guesser"}
                            </span>
                          </div>
                          <span className="shrink-0 font-mono font-semibold tabular-nums text-[#012D1D]">
                            {room.playerScores?.[p.id] ?? 0} pts
                          </span>
                        </li>
                      ))}
                  </ul>
                </div>
              )}

              {room.roundHistory && room.roundHistory.length > 0 && (
                <div className="flex flex-col gap-1.5 border-t border-[#C1C8C2]/40 pt-3">
                  <h2 className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#414844]">
                    Round history
                  </h2>
                  <ul className="flex flex-col gap-1.5">
                    {room.roundHistory.map((r) => (
                      <li
                        key={r.round_number}
                        className="flex items-center justify-between gap-2 rounded-xl bg-[#F7F3EB] px-3 py-1.5 text-xs"
                      >
                        <span className="shrink-0 font-semibold text-[#012D1D]">
                          Round {r.round_number}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-[#414844]">
                          “{r.sentence}”
                        </span>
                        <span className="shrink-0 rounded-full bg-[#FFF1D6] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#4F0E00]">
                          {Math.round(r.team_score)}%
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}
        </div>
      )}

      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#fdf9f1]">The story, drawn by your party</h2>
          <span className="text-xs text-[#d8e8dc]">{artists.length} comic panels</span>
        </div>
        <PhaserRevealBoard cards={artists.map((artist) => ({ name: artist.name, caption: room.scenes[artist.id], strokes: room.drawings[artist.id] }))} />
      </section>

      {/* Revealed Comic Panels + Chat */}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        <section className="flex flex-col gap-2 lg:col-span-8">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#012D1D]">
              Revealed Comic Panels
            </h2>
            <span className="text-xs text-[#414844]">Tap any frame to inspect</span>
          </div>

          <div className="motion-stagger grid grid-cols-1 gap-4 md:grid-cols-2">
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
                  onOpen={
                    strokes
                      ? () => setFocused({ name: artist.name, strokes, caption })
                      : undefined
                  }
                />
              );
            })}
          </div>
        </section>

        <aside className="lg:col-span-4 lg:sticky lg:top-20">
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
    </div>
  );
}
