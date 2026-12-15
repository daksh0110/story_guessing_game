import type { ReactNode } from "react";
import { useSession } from "@/hooks/useSession";
import { navigateTo } from "@/hooks/useHashRoute";

type AppLayoutProps = {
  children: ReactNode;
  hideHeader?: boolean;
};

export default function AppLayout({ children, hideHeader = false }: AppLayoutProps) {
  const { username } = useSession();

  return (
    <div className="relative flex min-h-screen flex-col bg-[#FDF9F1] text-[#1C1C17]">
      {!hideHeader && <header className="sticky top-0 z-30 w-full border-b border-[#C1C8C2]/60 bg-white/90">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-2 md:px-6">
          <button
            type="button"
            onClick={() => navigateTo("/")}
            className="group flex min-w-0 items-center gap-2.5 rounded-full pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#012D1D]"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#012D1D] text-white shadow-sm transition-transform group-hover:-rotate-6">
              <span
                className="material-symbols-outlined text-[20px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                auto_stories
              </span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-xl font-semibold tracking-tight text-[#012D1D]">
                StoryFrames
              </span>
              <span className="hidden rounded-full bg-[#D8F3DC] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.06em] text-[#006C48] sm:inline-block">
                Party Edition
              </span>
            </div>
          </button>

          {username && (
            <div className="inline-flex max-w-[12rem] shrink-0 items-center gap-2 rounded-full border border-[#C1C8C2]/70 bg-[#F7F3EB] py-1 pl-1.5 pr-3.5 sm:max-w-xs">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#012D1D] text-xs font-bold text-[#F4A261]">
                {username.trim().charAt(0).toUpperCase()}
              </span>
              <span className="truncate text-sm font-semibold text-[#1C1C17]">
                {username}
              </span>
            </div>
          )}
        </div>
      </header>}

      <main className={hideHeader ? "w-full flex-1" : "mx-auto w-full max-w-7xl flex-1 px-4 py-3 md:px-6 md:py-4"}>
        {children}
      </main>
    </div>
  );
}
