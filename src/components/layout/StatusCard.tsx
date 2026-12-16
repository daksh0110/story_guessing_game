import type { ReactNode } from "react";
import Card from "@/components/ui/Card";
import { ArcadePop } from "@/components/ui/ArcadeMotion";

type StatusCardProps = {
  title: string;
  description?: string;
  children?: ReactNode;
};

/** Used for loading, not-found, and "you need to do X first" states. */
export default function StatusCard({ title, description, children }: StatusCardProps) {
  return (
    <ArcadePop className="mx-auto my-8 w-full max-w-lg">
      <Card variant="panel" className="space-y-5 px-7 py-10 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[14px] border-2 border-warm-brown/50 bg-accent-container text-on-accent-container shadow-[0_3px_0_0_#D6C5B3]">
          <span className="material-symbols-outlined text-2xl" aria-hidden="true">
            menu_book
          </span>
        </div>
        <h1 className="font-headline text-[28px] leading-tight text-light-primary sm:text-[32px]">
          {title}
        </h1>

        {description && (
          <p className="text-[15px] font-medium text-light-on-surface-variant sm:text-base">
            {description}
          </p>
        )}

        {children && (
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            {children}
          </div>
        )}
      </Card>
    </ArcadePop>
  );
}
