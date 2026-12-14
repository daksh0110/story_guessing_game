import clsx from "clsx";
import type { HTMLAttributes } from "react";

type CardProps = HTMLAttributes<HTMLDivElement>;

export default function Card({ className, ...divProps }: CardProps) {
  return (
    <div
      className={clsx(
        "rounded-[28px] border border-[#C1C8C2]/60 bg-white p-5 shadow-sm transition-shadow sm:p-6",
        className,
      )}
      {...divProps}
    />
  );
}
