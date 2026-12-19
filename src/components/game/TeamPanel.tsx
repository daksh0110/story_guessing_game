import clsx from "clsx";
import { motion } from "framer-motion";
import type { Player, Team } from "@/types/game";
import { ARCADE_EASE } from "@/constants/motion";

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
    subtitle: "Draw together",
    icon: "brush",
    iconColor: "text-coral",
    emptyLabel: "Open drawer slot",
  },
  guessers: {
    title: "Guessers",
    subtitle: "Guess the story",
    icon: "search",
    iconColor: "text-light-secondary",
    emptyLabel: "Open guesser slot",
  },
};

export default function TeamPanel({ team, players, hostId, currentPlayerId }: TeamPanelProps) {
  const details = TEAM_DETAILS[team];

  return (
    <section
      aria-label={`${details.title} team`}
      className="flex flex-col gap-2.5 rounded-[18px] border-2 border-warm-brown-light bg-light-surface-container-low p-3.5 sm:p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span
            className={clsx("material-symbols-outlined text-[18px]", details.iconColor)}
            aria-hidden="true"
          >
            {details.icon}
          </span>
          <h3 className="font-title text-[17px] font-bold leading-snug text-light-primary">
            {details.title} ({players.length})
          </h3>
        </div>
        <span className="text-[13px] font-medium text-light-on-surface-variant">
          {details.subtitle}
        </span>
      </div>

      {players.length === 0 ? (
        <div className="flex flex-1 items-center justify-center gap-2 rounded-[14px] border-2 border-dashed border-warm-brown-light bg-light-surface-bright/60 p-4 text-light-on-surface-variant">
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            person_add
          </span>
          <span className="text-[14px] font-medium">{details.emptyLabel}</span>
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {players.map((player, index) => {
            const isHost = player.id === hostId;
            const isMe = player.id === currentPlayerId;
            const initial = player.name.trim().charAt(0).toUpperCase() || "?";

            return (
              <motion.li
                key={player.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: index * 0.04, ease: ARCADE_EASE }}
                className="flex items-center justify-between gap-2 rounded-[14px] border-2 border-warm-brown-light bg-light-surface-bright p-2.5 shadow-[0_2px_0_0_#D6C5B3]"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <div
                    className={clsx(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-[13px] font-bold",
                      player.ready
                        ? "border-light-primary bg-light-primary-container text-light-on-primary"
                        : "border-warm-brown-light bg-light-surface-container text-light-primary",
                    )}
                  >
                    {initial}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="truncate text-[15px] font-bold text-light-on-surface">
                        {player.name}
                      </span>
                      {isHost && (
                        <span
                          className="material-symbols-outlined text-[15px] text-coral"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                          title="Host"
                          aria-label="Host"
                        >
                          workspace_premium
                        </span>
                      )}
                    </div>
                    {(isMe || isHost) && (
                      <span className="block text-[12px] font-medium text-light-on-surface-variant">
                        {[isMe ? "You" : null, isHost ? "Host" : null]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    )}
                  </div>
                </div>

                <span
                  className={clsx(
                    "shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold",
                    player.ready
                      ? "border-success/30 bg-success-container text-on-success-container"
                      : "border-warm-brown/30 bg-accent-container text-on-accent-container",
                  )}
                >
                  {player.ready ? "Ready" : "Waiting"}
                </span>
              </motion.li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
