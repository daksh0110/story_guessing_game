import clsx from "clsx";
import type { ButtonHTMLAttributes } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  block?: boolean;
};

const variantClasses: Record<ButtonVariant, string> = {
  primary: "bg-coral text-white shadow-lg shadow-coral/15 hover:-translate-y-0.5 hover:bg-coral-dark hover:shadow-xl",
  secondary: "bg-teal text-white shadow-lg shadow-teal/15 hover:-translate-y-0.5 hover:bg-teal-dark",
  ghost: "border border-ink/10 bg-white text-ink shadow-sm hover:-translate-y-0.5 hover:border-ink/25 hover:shadow-md",
  danger: "border border-coral/25 bg-white text-coral-dark shadow-sm hover:bg-coral/10",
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
        "inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold tracking-wide transition duration-200",
        "active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50",
        "whitespace-normal text-center leading-snug",
        "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-teal",
        variantClasses[variant],
        block && "w-full",
        className,
      )}
      {...buttonProps}
    />
  );
}
