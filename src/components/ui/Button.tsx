import clsx from "clsx";
import { motion, type HTMLMotionProps } from "framer-motion";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "success"
  | "mint"
  | "surface"
  | "ghost"
  | "danger";

export type ButtonSize = "sm" | "md" | "lg";

type ButtonProps = Omit<HTMLMotionProps<"button">, "ref"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
  pill?: boolean;
};

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-coral text-on-coral border-2 border-on-coral-container shadow-[0_4px_0_0_#5C1B0E]",
  secondary:
    "bg-light-secondary text-light-on-secondary border-2 border-light-primary shadow-[0_4px_0_0_#002717]",
  success:
    "bg-success text-on-success border-2 border-light-primary shadow-[0_4px_0_0_#0F3824]",
  mint:
    "bg-light-secondary-container text-light-on-secondary-container border-2 border-light-on-primary-container/30 shadow-[0_3px_0_0_#002717]",
  surface:
    "bg-light-surface-bright text-light-primary border-2 border-warm-brown-light shadow-[0_4px_0_0_#D6C5B3]",
  ghost:
    "bg-light-surface-container-low text-light-on-surface border-2 border-warm-brown-light shadow-[0_3px_0_0_#D6C5B3] hover:bg-light-surface-container",
  danger:
    "bg-error-container text-on-error-container border-2 border-error/35 shadow-[0_3px_0_0_#93000A] hover:bg-error hover:text-on-error",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-[13px]",
  md: "px-5 py-3 text-[15px]",
  lg: "px-6 py-3.5 text-[15px]",
};

export default function Button({
  variant = "primary",
  size = "md",
  block = false,
  pill = false,
  className,
  type = "button",
  disabled,
  ...buttonProps
}: ButtonProps) {
  return (
    <motion.button
      type={type}
      disabled={disabled}
      whileHover={disabled ? undefined : { y: -2 }}
      whileTap={disabled ? undefined : { y: 2 }}
      transition={{ duration: 0.1, ease: "easeOut" }}
      className={clsx(
        "inline-flex items-center justify-center gap-2 font-bold tracking-[0.2px] transition-colors duration-100",
        pill ? "rounded-full" : "rounded-[14px]",
        "disabled:cursor-not-allowed disabled:opacity-55",
        "whitespace-normal text-center leading-snug",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
        variantClasses[variant],
        sizeClasses[size],
        block && "w-full",
        className,
      )}
      {...buttonProps}
    />
  );
}
