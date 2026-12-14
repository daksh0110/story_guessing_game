import clsx from "clsx";
import type { ButtonHTMLAttributes } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  block?: boolean;
};

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-[#C23E2D] text-white shadow-sm hover:opacity-95 active:translate-y-0.5",
  secondary:
    "bg-[#006C48] text-white shadow-sm hover:opacity-95 active:translate-y-0.5",
  ghost:
    "border border-[#C1C8C2]/70 bg-[#F7F3EB] text-[#1C1C17] hover:bg-[#F1EDE6]",
  danger:
    "border border-[#BA1A1A]/25 bg-white text-[#BA1A1A] hover:bg-[#FFDAD6]/40",
};

export default function Button({
  variant = "primary",
  block = false,
  className,
  type = "button",
  ...buttonProps
}: ButtonProps) {
  return (
    <button
      type={type}
      className={clsx(
        "inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold tracking-[0.01em] transition duration-150 ease-out",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "whitespace-normal text-center leading-snug",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#012D1D] focus-visible:ring-offset-2",
        variantClasses[variant],
        block && "w-full",
        className,
      )}
      {...buttonProps}
    />
  );
}
