import clsx from "clsx";
import type { HTMLAttributes } from "react";

type CardProps = HTMLAttributes<HTMLDivElement>;

export default function Card({ className, ...divProps }: CardProps) {
  return (
    <div
      className={clsx(
        "motion-card rounded-[1.65rem] border border-ink/[.07] bg-white p-5 shadow-[0_12px_38px_-28px_rgba(25,35,31,.32)] transition-shadow sm:p-6",
        className,
      )}
      {...divProps}
    />
  );
}
