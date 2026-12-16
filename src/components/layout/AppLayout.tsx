import type { ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import { useSession } from "@/hooks/useSession";
import { navigateTo } from "@/hooks/useHashRoute";

type AppLayoutProps = {
  children: ReactNode;
};

export default function AppLayout({ children }: AppLayoutProps) {
  const { username } = useSession();
  const initial = username ? username.trim().charAt(0).toUpperCase() : "";

  return (
    <MotionConfig reducedMotion="user">
      <div className="arcade-backdrop flex min-h-screen flex-col text-light-on-surface md:p-4">
        <div className="arcade-mat mx-auto flex w-full max-w-7xl flex-1 flex-col overflow-hidden bg-light-surface md:rounded-[24px] md:border-2 md:border-warm-brown md:shadow-[0_10px_0_0_#002717,0_24px_48px_-12px_rgba(0,0,0,0.45)]">
          <header className="sticky top-0 z-30 border-b-2 border-warm-brown-light bg-light-surface-bright/95 shadow-[0_3px_0_0_rgba(214,197,179,0.5)]">
            <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-4 px-4 md:px-6">
              <button
                type="button"
                onClick={() => navigateTo("/")}
                className="group flex min-w-0 items-center gap-2 rounded-full pr-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
              >
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] border-2 border-light-primary bg-light-primary-container text-light-on-primary shadow-[0_2px_0_0_#002717] transition-transform duration-100 group-hover:-translate-y-0.5 sm:h-10 sm:w-10 sm:shadow-[0_3px_0_0_#002717]">
                  <span
                    className="material-symbols-outlined text-[18px] sm:text-[20px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                    aria-hidden="true"
                  >
                    menu_book
                  </span>
                </span>
                <span className="font-headline text-[24px] leading-[30px] tracking-tight text-light-primary sm:text-[26px]">
                  StoryFrames
                </span>
                <span className="hidden items-center rounded-full border border-light-secondary/30 bg-light-secondary-container px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.5px] text-light-on-secondary-container sm:inline-flex">
                  Party Edition
                </span>
              </button>

              {username && (
                <div className="inline-flex max-w-[12rem] shrink-0 items-center gap-2 rounded-full border-2 border-warm-brown-light bg-light-surface-container-low py-0.5 pl-1 pr-3 shadow-[0_2px_0_0_#D6C5B3] sm:max-w-xs sm:py-1 sm:pl-1.5 sm:pr-3.5">
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-light-primary-container text-[11px] font-bold text-light-on-primary sm:h-7 sm:w-7">
                    {initial}
                  </span>
                  <span className="truncate text-[12px] font-bold tabular-nums text-light-on-surface sm:text-[13px]">
                    {username}
                  </span>
                </div>
              )}
            </div>
          </header>

          <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-3 md:px-6 md:py-4">
            {children}
          </main>
        </div>
      </div>
    </MotionConfig>
  );
}
