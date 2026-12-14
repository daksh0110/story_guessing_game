import clsx from "clsx";
import type { Player, Team } from "@/types/game";

type TeamPanelProps = {
  team: Team;
  players: Player[];
  hostId: string;
  currentPlayerId: string;
};

const TEAM_DETAILS: Record<
  Team,
  { title: string; subtitle: string; icon: string; iconColor: string; emptyLabel: string }
> = {
  artists: {
    title: "Drawers",
    subtitle: "1 scene each",
    icon: "brush",
    iconColor: "text-[#C23E2D]",
    emptyLabel: "Open drawer slot",
  },
  guessers: {
    title: "Guessers",
    subtitle: "Rebuild story",
    icon: "search",
    iconColor: "text-[#006C48]",
    emptyLabel: "Open guesser slot",
  },
};

export default function TeamPanel({ team, players, hostId, currentPlayerId }: TeamPanelProps) {
  const details = TEAM_DETAILS[team];

  return (
    <section
      aria-label={`${details.title} team`}
      className="flex flex-col gap-2.5 rounded-[20px] border border-[#C1C8C2]/50 bg-[#F7F3EB] p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span
            className={clsx("material-symbols-outlined text-base", details.iconColor)}
            aria-hidden="true"
          >
            {details.icon}
          </span>
          <h3 className="text-lg font-bold text-[#1C1C17]">
            {details.title} ({players.length})
          </h3>
        </div>
        <span className="text-xs font-medium text-[#414844]">{details.subtitle}</span>
      </div>

      {players.length === 0 ? (
        <div className="flex items-center justify-center gap-1.5 rounded-2xl border border-dashed border-[#C1C8C2] p-4 text-[#414844]">
          <span className="material-symbols-outlined text-base" aria-hidden="true">
            person_add
          </span>
          <span className="text-xs font-medium">{details.emptyLabel}</span>
        </div>
      ) : (
        <ul className="motion-stagger flex flex-col gap-2">
          {players.map((player) => {
            const isHost = player.id === hostId;
            const isMe = player.id === currentPlayerId;
            const initial = player.name.trim().charAt(0).toUpperCase() || "?";

            return (
              <li
                key={player.id}
                className="flex items-center justify-between gap-2 rounded-2xl border border-[#C1C8C2]/50 bg-white p-2.5"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <div
                    className={clsx(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold",
                      player.ready
                        ? "bg-[#012D1D] text-[#D8F3DC] ring-2 ring-[#52B788]"
                        : "bg-[#F1EDE6] text-[#1C1C17] ring-2 ring-[#C1C8C2]",
                    )}
                  >
                    {initial}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="truncate text-sm font-semibold text-[#1C1C17]">
                        {player.name}
                      </span>
                      {isHost && (
                        <span
                          className="material-symbols-outlined text-sm text-[#F4A261]"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                          title="Host"
                          aria-label="Host"
                        >
                          workspace_premium
                        </span>
                      )}
                    </div>
                    {(isMe || isHost) && (
                      <span className="block text-xs text-[#414844]">
                        {[isMe ? "You" : null, isHost ? "Host" : null]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    )}
                  </div>
                </div>

                <span
                  className={clsx(
                    "shrink-0 rounded-full px-3 py-1 text-xs font-semibold",
                    player.ready
                      ? "bg-[#D8F3DC] text-[#006C48]"
                      : "bg-[#FFF1D6] text-[#4F0E00]",
                  )}
                >
                  {player.ready ? "Ready" : "Waiting"}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
