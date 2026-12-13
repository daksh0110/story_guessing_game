import type { ReactNode } from "react";
import { useSession } from "@/hooks/useSession";
import { navigateTo } from "@/hooks/useHashRoute";
import logoIcon from "@/assets/svgs/logo.svg";
import Icon from "@/components/ui/Icon";

type AppLayoutProps = {
  children: ReactNode;
};

export default function AppLayout({ children }: AppLayoutProps) {
  const { username } = useSession();

  return (
    <div className="relative flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 mx-auto flex w-full max-w-7xl items-center justify-between gap-2 border-b border-ink/10 bg-paper/95 px-3 py-2 sm:gap-3 sm:px-8 sm:py-3">
        <button
          type="button"
          onClick={() => navigateTo("/")}
          className="group flex min-w-0 items-center gap-2 rounded-xl focus-visible:outline-3 focus-visible:outline-teal sm:gap-3"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ink text-sun shadow-lg shadow-ink/15 transition-transform group-hover:-rotate-6 sm:h-10 sm:w-10 sm:rounded-2xl"><Icon src={logoIcon} alt="StoryFrames home" className="h-7 w-7 brightness-0 invert" /></span>
          <span className="whitespace-nowrap font-display text-base font-bold tracking-tight sm:text-2xl">Story<span className="text-teal">Frames</span><span className="ml-1 hidden align-middle text-[9px] font-bold uppercase tracking-[.24em] text-muted sm:ml-2 sm:inline">Party edition</span></span>
        </button>

        {username && (
          <span className="max-w-[7.5rem] shrink-0 truncate rounded-full border border-ink/10 bg-white/80 px-2.5 py-1.5 text-[10px] font-bold shadow-sm sm:max-w-xs sm:px-4 sm:py-2 sm:text-sm">
            Playing as {username}
          </span>
        )}
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-3 pb-8 pt-3 sm:px-8 sm:pb-14 sm:pt-7">
        {children}
      </main>
    </div>
  );
}
