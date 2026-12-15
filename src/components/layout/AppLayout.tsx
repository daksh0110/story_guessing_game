import type { ReactNode } from "react";

type AppLayoutProps = {
  children: ReactNode;
  hideHeader?: boolean;
};

/** Full-bleed game shell. Individual screens own their in-game navigation and HUD. */
export default function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="relative min-h-[100svh] w-full overflow-x-hidden bg-[#0b3024] text-[#1c1c17]">
      <main className="min-h-[100svh] w-full">{children}</main>
    </div>
  );
}
