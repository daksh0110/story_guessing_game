import clsx from "clsx";
import type { HTMLAttributes } from "react";

export type CardVariant = "elevated" | "cabinet" | "panel" | "accent";

type CardProps = HTMLAttributes<HTMLDivElement> & {
  variant?: CardVariant;
  noPadding?: boolean;
};

const variantClasses: Record<CardVariant, string> = {
  elevated:
    "rounded-[24px] bg-light-surface-container-lowest text-light-on-surface border-2 border-warm-brown-light shadow-[0_5px_0_0_#D6C5B3,0_10px_24px_-6px_rgba(29,28,21,0.08)]",
  cabinet:
    "rounded-[24px] bg-light-primary-container text-light-on-primary border-2 border-light-primary shadow-[0_6px_0_0_#002717,0_16px_32px_-8px_rgba(0,39,23,0.28)]",
  panel:
    "rounded-[24px] bg-light-surface-container-lowest text-light-on-surface border-2 border-warm-brown shadow-[0_6px_0_0_#7A5438,0_14px_28px_-8px_rgba(29,28,21,0.12)]",
  accent:
    "rounded-[24px] bg-accent-container text-on-accent-container border-2 border-warm-brown shadow-[0_4px_0_0_#D6C5B3]",
};

export default function Card({
  variant = "elevated",
  noPadding = false,
  className,
  ...divProps
}: CardProps) {
  const paddingClass = noPadding
    ? ""
    : variant === "accent"
      ? "px-4 py-3 sm:px-6"
      : "p-4 sm:p-5";
  return (
    <div
      className={clsx(variantClasses[variant], paddingClass, className)}
      {...divProps}
    />
  );
}
