import type { ReactNode } from "react";
import { useSession } from "@/hooks/useSession";
import { navigateTo, type Route } from "@/hooks/useHashRoute";

type AppLayoutProps = { children: ReactNode; activeRoute: Route["name"] };

const NAV_ITEMS: { label: string; icon: string; path: string; routes: Route["name"][] }[] = [
  { label: "Play", icon: "sports_esports", path: "/", routes: ["home", "create", "join", "lobby", "game", "notFound"] },
  { label: "Stories", icon: "auto_stories", path: "/gallery", routes: ["gallery"] },
  { label: "Scores", icon: "emoji_events", path: "/leaderboard", routes: ["leaderboard"] },
  { label: "Player", icon: "face", path: "/profile", routes: ["profile"] },
];

const ROUTE_LABELS: Record<Route["name"], string> = {
  home: "WOODLAND PARTY", create: "BUILD YOUR PARTY", join: "JOIN THE ADVENTURE",
  lobby: "THE PARTY IS GATHERING", game: "LIVE STORY ROUND",
  gallery: "STORYBOOK COLLECTION", leaderboard: "WOODLAND CUP",
  profile: "PLAYER CAMP", notFound: "LOST IN THE WOODS",
};

export default function AppLayout({ children, activeRoute }: AppLayoutProps) {
  const { username } = useSession();
  const initial = username.trim().charAt(0).toUpperCase() || "✦";

  return (
    <div className="relative isolate flex min-h-[100svh] w-full flex-col overflow-x-clip bg-[#08291f] text-[#173d2c]">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[radial-gradient(ellipse_at_18%_8%,rgba(82,142,91,.26),transparent_35%),radial-gradient(ellipse_at_90%_35%,rgba(244,162,97,.12),transparent_30%),radial-gradient(ellipse_at_50%_100%,rgba(27,71,52,.8),transparent_55%),#08291f]"><div className="absolute inset-0 opacity-20 [background-image:radial-gradient(rgba(216,243,220,.8)_1px,transparent_1px)] [background-size:28px_28px]" /></div>

      <header className="relative z-20 mx-auto flex w-full max-w-[1440px] items-center justify-between gap-3 px-3 pb-2 pt-[max(.65rem,env(safe-area-inset-top))] sm:px-6 sm:pt-4">
        <button type="button" onClick={() => navigateTo("/")} aria-label="StoryFrames home" className="group inline-flex min-w-0 items-center gap-2.5 rounded-2xl border border-[#f4a261]/45 bg-[#0b3024]/90 px-3 py-2 text-left shadow-[0_4px_0_rgba(2,19,14,.55)] backdrop-blur-md transition hover:-translate-y-0.5 sm:px-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-[#f4a261] bg-[#f4a261] text-xl text-[#08291f] shadow-[inset_0_-3px_0_rgba(0,0,0,.12)]">🌿</span>
          <span className="min-w-0 leading-none">
            <span className="block truncate font-display text-lg font-bold tracking-wide text-[#fff8e9] sm:text-xl">StoryFrames</span>
            <span className="mt-1 block font-mono text-[8px] font-bold tracking-[.2em] text-[#a8dfbf] sm:text-[9px]">A WOODLAND PARTY GAME</span>
          </span>
        </button>

        <div className="hidden items-center gap-2 rounded-full border border-[#a8dfbf]/25 bg-[#0b3024]/85 px-4 py-2 shadow-lg backdrop-blur-md sm:flex">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#a8dfbf] shadow-[0_0_12px_#a8dfbf]" />
          <span className="font-mono text-[10px] font-bold tracking-[.14em] text-[#d8f3dc]">{ROUTE_LABELS[activeRoute]}</span>
        </div>

        <div className="inline-flex max-w-[42vw] items-center gap-2 rounded-2xl border border-[#f4a261]/40 bg-[#0b3024]/90 py-1 pl-1 pr-2.5 shadow-[0_4px_0_rgba(2,19,14,.55)] backdrop-blur-md sm:max-w-[220px] sm:pr-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#f4a261] bg-[#f4a261] font-display text-sm font-bold text-[#08291f]">{initial}</span>
          <span className="truncate text-xs font-bold text-[#fff8e9] sm:text-sm">{username || "Guest Player"}</span>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col px-2 pb-3 pt-1 sm:px-5 sm:pb-5 sm:pt-2">
        <div className="game-world-panel relative flex min-h-[min(720px,calc(100svh-150px))] flex-1 flex-col overflow-hidden rounded-[26px] border-[3px] border-[#f4a261]/80 bg-[#fdf9f1] p-2 shadow-[0_9px_0_#4b321e,0_24px_70px_rgba(0,0,0,.38)] sm:rounded-[34px] sm:p-3 lg:p-4">
          <div aria-hidden="true" className="pointer-events-none absolute inset-[7px] rounded-[19px] border border-[#d8c6a5] sm:inset-[10px] sm:rounded-[25px]" />
          <div className="relative flex flex-1 flex-col overflow-x-clip rounded-[19px] bg-[radial-gradient(circle_at_12%_10%,rgba(244,162,97,.11),transparent_28%),radial-gradient(circle_at_92%_84%,rgba(82,183,136,.12),transparent_30%),#f7f3eb] px-2 py-3 sm:rounded-[25px] sm:px-4 sm:py-5 lg:px-6 lg:py-6">
            <div aria-hidden="true" className="pointer-events-none absolute right-5 top-4 hidden select-none font-display text-2xl text-[#d9c7a6]/55 sm:block">✦</div>
            <div aria-hidden="true" className="pointer-events-none absolute bottom-5 left-5 hidden select-none font-display text-xl text-[#d9c7a6]/55 sm:block">✿</div>
            {children}
          </div>
        </div>
      </main>

      <nav aria-label="Game menu" className="relative z-30 mx-auto mb-[max(.55rem,env(safe-area-inset-bottom))] w-[calc(100%-1rem)] max-w-[620px] rounded-[22px] border border-[#a8dfbf]/25 bg-[#08291f]/95 p-1.5 shadow-[0_8px_30px_rgba(0,0,0,.38)] backdrop-blur-xl sm:mb-4 sm:p-2">
        <div className="grid grid-cols-4 gap-1.5">
          {NAV_ITEMS.map((item) => {
            const isCurrent = item.routes.includes(activeRoute);
            return (
              <button key={item.path} type="button" onClick={() => navigateTo(item.path)} aria-current={isCurrent ? "page" : undefined}
                className={`flex min-h-[54px] flex-col items-center justify-center gap-0.5 rounded-[16px] border px-1 py-1.5 text-[10px] font-extrabold transition-all active:translate-y-0.5 sm:min-h-[58px] sm:text-xs ${isCurrent ? "border-[#ffe0a0] bg-[#f4a261] text-[#08291f] shadow-[0_3px_0_#9b572c]" : "border-transparent bg-[#174734]/70 text-[#d8f3dc] hover:border-[#a8dfbf]/35 hover:bg-[#245b3d]" }`}>
                <span className="material-symbols-outlined text-[21px]" aria-hidden="true">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
