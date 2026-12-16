import clsx from "clsx";
import { motion } from "framer-motion";
import { useId } from "react";

type OptionGroupProps<T extends string | number> = {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  formatOption?: (option: T) => string;
  disabled?: boolean;
  labelClassName?: string;
  darkSurface?: boolean;
};

/** Pill-style tactile arcade single choice, for settings such as difficulty and team. */
export default function OptionGroup<T extends string | number>({
  label,
  options,
  value,
  onChange,
  formatOption = (option: T) => String(option),
  disabled = false,
  labelClassName,
  darkSurface = false,
}: OptionGroupProps<T>) {
  const labelId = useId();

  return (
    <div role="radiogroup" aria-labelledby={labelId} className="space-y-2">
      <p
        id={labelId}
        className={clsx(
          "text-[13px] font-bold tracking-[0.3px]",
          darkSurface ? "text-light-on-primary" : "text-light-on-surface",
          labelClassName,
        )}
      >
        {label}
      </p>

      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const active = option === value;

          return (
            <motion.button
              key={String(option)}
              type="button"
              role="radio"
              aria-checked={active}
              disabled={disabled}
              whileTap={disabled ? undefined : { y: 2 }}
              transition={{ duration: 0.08 }}
              onClick={() => onChange(option)}
              className={clsx(
                "rounded-full border-2 px-4 py-2 text-[13px] font-bold tracking-[0.2px] transition-colors duration-100",
                active
                  ? "border-light-primary bg-light-primary-container text-light-on-primary shadow-[0_3px_0_0_#002717]"
                  : "border-warm-brown-light bg-light-surface-container-low text-light-on-surface shadow-[0_2px_0_0_#D6C5B3] hover:bg-light-surface-container",
                disabled && "cursor-not-allowed opacity-50",
              )}
            >
              {formatOption(option)}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
