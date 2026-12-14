import type { ReactNode } from "react";
import Card from "@/components/ui/Card";

type StatusCardProps = {
  title: string;
  description?: string;
  children?: ReactNode;
};

/** Used for loading, not-found, and "you need to do X first" states. */
export default function StatusCard({ title, description, children }: StatusCardProps) {
  return (
    <Card className="mx-auto my-8 max-w-lg space-y-5 px-7 py-10 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF1D6] text-[#4F0E00] border border-[#F4A261]/60">
        <span className="material-symbols-outlined text-2xl" aria-hidden="true">
          auto_stories
        </span>
      </div>
      <h1 className="font-display text-2xl font-bold tracking-tight text-[#012D1D] sm:text-3xl">
        {title}
      </h1>

      {description && <p className="text-sm text-[#414844] sm:text-base">{description}</p>}

      {children && (
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          {children}
        </div>
      )}
    </Card>
  );
}
