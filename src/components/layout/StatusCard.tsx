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
    <Card className="mx-auto max-w-lg space-y-5 border-0 px-7 py-10 text-center shadow-[0_22px_70px_-35px_rgba(25,35,31,.35)]">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sun/35 text-2xl">✦</div><h1 className="font-display text-3xl font-bold tracking-tight">{title}</h1>

      {description && <p className="text-muted">{description}</p>}

      {children && (
        <div className="flex flex-wrap items-center justify-center gap-3">
          {children}
        </div>
      )}
    </Card>
  );
}
