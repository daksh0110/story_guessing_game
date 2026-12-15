import type { ReactNode } from "react";
import { useSession } from "@/hooks/useSession";
import { navigateTo, type Route } from "@/hooks/useHashRoute";

type AppLayoutProps = {
  children: ReactNode;
  activeRoute: Route["name"];
};

const NAV_ITEMS: {
  label: string;
  icon: string;
  path: string;
  routes: Route["name"][];
}[] = [
  { label: "Play", icon: "sports_esports", path: "/", routes: ["home", "create", "join", "lobby", "game", "notFound"] },
  { label: "Storybook", icon: "auto_stories", path: "/gallery", routes: ["gallery"] },
  { label: "High Scores", icon: "leaderboard", path: "/leaderboard", routes: ["leaderboard"] },
  { label: "Player Card", icon: "person", path: "/profile", routes: ["profile"] },
];

const ROUTE_LABELS: Record<Route["name"], string> = {
  home: "MAIN MENU",
  create: "CREATE PARTY",
  join: "JOIN PARTY",
  lobby: "WAITING ROOM",
  game: "LIVE ROUND",
  gallery: "STORYBOOK",
  leaderboard: "HIGH SCORES",
  profile: "PLAYER CARD",
  notFound: "LOST IN THE WOODS",
};

export default function AppLayout({ children, activeRoute }: AppLayoutProps) {
  const { username } = useSession();
  const initial = username.trim().charAt(0).toUpperCase() || "?";

  return (
    <div className="relative flex min-h-[100svh] w-full flex-col overflow-x-clip bg-[#092A20] text-[#FFF8E9]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "radial-gradient(#8bc5a0 1px, transparent 1px), radial-gradient(circle at 50% 30%, rgba(244,162,97,.16), transparent 42%)",
          backgroundSize: "24px 24px, 100% 100%",
        }}
      />

      <header className="app-header sticky top-0 z-30 border-b border-[#52B788]/30 bg-[#092A20]/95">
        <div className="mx-auto flex w-full max-w-[1480px] flex-wrap items-center gap-x-4 gap-y-2 px-3 py-2.5 sm:px-6">
          <button
            type="button"
            onClick={() => navigateTo("/")}
            className="inline-flex items-center gap-2 text-[#FFF8E9]"
            aria-label="StoryFrames home"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#F4A261] bg-[#1B4332] text-[#F4A261] shadow-[0_3px_0_#071E17]">
              <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                sports_esports
              </span>
            </span>
            <span className="flex flex-col items-start leading-none">
              <span className="font-display text-lg font-bold tracking-wide sm:text-xl">
                StoryFrames
              </span>
              <span className="mt-1 font-mono text-[9px] font-bold tracking-[0.18em] text-[#86AF99]">
                PARTY GAME
              </span>
            </span>
          </button>

          <div className="hidden items-center gap-2 rounded-lg border border-[#52B788]/30 bg-[#1B4332] px-3 py-2 sm:flex">
            <span className="h-2 w-2 rounded-full bg-[#52B788] shadow-[0_0_10px_#52B788]" />
            <span className="font-mono text-[10px] font-bold tracking-[0.12em] text-[#D8F3DC]">
              {ROUTE_LABELS[activeRoute]}
            </span>
          </div>

          <div className="ml-auto inline-flex max-w-[170px] items-center gap-2 rounded-xl border border-[#F4A261]/50 bg-[#1B4332] py-1 pl-1 pr-3 shadow-[0_3px_0_#071E17]">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#F4A261] bg-[#F4A261] font-display text-sm font-bold text-[#092A20]">
              {initial}
            </span>
            <span className="truncate text-xs font-bold text-[#FFF8E9] sm:text-sm">
              {username || "Player"}
            </span>
            <span
              className="material-symbols-outlined text-base text-[#86AF99]"
              aria-hidden="true"
            >
              expand_more
            </span>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-[1480px] flex-1 flex-col px-2 py-3 sm:px-5 sm:py-5">
        <div className="flex flex-1 flex-col rounded-[26px] border-[3px] border-[#F4A261]/70 bg-[#FDF9F1] p-2 text-[#1C1C17] shadow-[0_8px_0_#071E17,0_18px_50px_rgba(0,0,0,.32)] sm:rounded-[32px] sm:p-4">
          <div className="flex-1 rounded-[20px] border border-[#C1C8C2]/50 bg-[#F7F3EB] px-3 py-4 sm:rounded-[25px] sm:px-6 sm:py-6 lg:px-8">
            {children}
          </div>
        </div>
      </main>

      <nav
        aria-label="Game modes"
        className="sticky bottom-0 z-30 mt-auto border-t border-[#52B788]/30 bg-[#092A20]/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-8px_24px_rgba(0,0,0,.24)]"
      >
        <div className="mx-auto grid w-full max-w-2xl grid-cols-4 gap-1">
          {NAV_ITEMS.map((item) => {
            const isCurrent = item.routes.includes(activeRoute);
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => navigateTo(item.path)}
                aria-current={isCurrent ? "page" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl border px-1 py-2 text-[10px] font-bold transition-all sm:min-h-16 sm:text-xs ${
                  isCurrent
                    ? "border-[#F4A261] bg-[#F4A261] text-[#092A20] shadow-[0_3px_0_#8F4C24]"
                    : "border-[#52B788]/25 bg-[#1B4332] text-[#D8F3DC] hover:border-[#52B788]/70 hover:bg-[#22543D]"
                }`}
              >
                <span className="material-symbols-outlined text-xl" aria-hidden="true">
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
