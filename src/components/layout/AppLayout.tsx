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
      <header className="sticky top-0 z-30 mx-auto flex w-full max-w-7xl items-center justify-between gap-2 border-b border-ink/10 bg-paper/90 px-3 py-2.5 backdrop-blur-xl sm:gap-3 sm:px-8 sm:py-3">
        <button
          type="button"
          onClick={() => navigateTo("/")}
          className="group flex items-center gap-3 rounded-xl focus-visible:outline-3 focus-visible:outline-teal"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-ink text-sun shadow-lg shadow-ink/15 transition-transform group-hover:-rotate-6"><Icon src={logoIcon} alt="StoryFrames home" className="h-7 w-7 brightness-0 invert" /></span>
          <span className="font-display text-lg font-bold tracking-tight sm:text-2xl">Story<span className="text-teal">Frames</span><span className="ml-2 align-middle text-[9px] font-bold uppercase tracking-[.24em] text-muted">Party edition</span></span>
        </button>

        {username && (
          <span className="max-w-[10rem] truncate rounded-full border border-ink/10 bg-white/80 px-3 py-1.5 text-[11px] font-bold shadow-sm sm:max-w-xs sm:px-4 sm:py-2 sm:text-sm">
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
