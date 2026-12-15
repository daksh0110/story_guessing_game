import type { ReactNode } from "react";
import { useSession } from "@/hooks/useSession";
import { navigateTo, type Route } from "@/hooks/useHashRoute";

type AppLayoutProps = {
  children: ReactNode;
  activeRoute: Route["name"];
};

const NAV_ITEMS: {
  label: string;
  path: string;
  routes: Route["name"][];
}[] = [
  { label: "Play", path: "/", routes: ["home", "create", "join", "lobby", "game", "notFound"] },
  { label: "Stories", path: "/gallery", routes: ["gallery"] },
  { label: "Leaderboard", path: "/leaderboard", routes: ["leaderboard"] },
  { label: "Profile", path: "/profile", routes: ["profile"] },
];

export default function AppLayout({ children, activeRoute }: AppLayoutProps) {
  const { username } = useSession();
  const initial = username.trim().charAt(0).toUpperCase() || "?";

  return (
    <div className="flex min-h-[100svh] w-full flex-col overflow-x-clip bg-[#F7F3EB] text-[#1C1C17]">
      <header className="app-header sticky top-0 z-30 border-b border-[#C1C8C2]/60 bg-white/95">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5 sm:px-6">
          <button
            type="button"
            onClick={() => navigateTo("/")}
            className="inline-flex items-center gap-2 text-[#012D1D]"
            aria-label="StoryFrames home"
          >
            <span className="material-symbols-outlined text-2xl" aria-hidden="true">
              auto_stories
            </span>
            <span className="font-display text-xl font-bold tracking-tight">
              StoryFrames
            </span>
          </button>
          <span className="hidden text-xs font-semibold text-[#64716A] sm:inline">
            Party Edition
          </span>

          <nav
            aria-label="Main navigation"
            className="order-3 flex w-full items-center gap-1 overflow-x-auto sm:gap-2 lg:order-none lg:ml-auto lg:w-auto"
          >
            {NAV_ITEMS.map((item) => {
              const isCurrent = item.routes.includes(activeRoute);
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => navigateTo(item.path)}
                  aria-current={isCurrent ? "page" : undefined}
                  className={`shrink-0 rounded-full px-3 py-2 text-xs font-semibold transition-colors sm:px-4 sm:text-sm ${
                    isCurrent
                      ? "bg-[#012D1D] text-white"
                      : "text-[#414844] hover:bg-[#F7F3EB] hover:text-[#012D1D]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="ml-auto inline-flex max-w-[150px] items-center gap-2 rounded-full border border-[#C1C8C2]/60 bg-[#F7F3EB] py-1 pl-1 pr-3 lg:ml-0">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#D8F3DC] font-display text-sm font-bold text-[#006C48]">
              {initial}
            </span>
            <span className="truncate text-xs font-semibold text-[#012D1D] sm:text-sm">
              {username || "Player"}
            </span>
          </div>
        </div>
      </header>

      <main className="flex w-full flex-1 flex-col">{children}</main>

      <footer className="mt-auto border-t border-[#C1C8C2]/60 bg-white">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="font-display text-sm font-semibold text-[#012D1D]">
              StoryFrames
            </p>
            <p className="text-xs text-[#64716A]">
              One story, told together.
            </p>
          </div>
          <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-4 gap-y-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => navigateTo(item.path)}
                className="text-xs font-semibold text-[#414844] hover:text-[#006C48]"
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}
