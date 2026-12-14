import clsx from "clsx";
import { useId } from "react";

type OptionGroupProps<T extends string | number> = {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  formatOption?: (option: T) => string;
  disabled?: boolean;
  labelClassName?: string;
};

/** Pill-style single choice, for settings such as difficulty and team. */
export default function OptionGroup<T extends string | number>({
  label,
  options,
  value,
  onChange,
  formatOption = (option: T) => String(option),
  disabled = false,
}: OptionGroupProps<T>) {
  const labelId = useId();

  return (
    <div role="radiogroup" aria-labelledby={labelId} className="space-y-2">
      <p
        id={labelId}
        className={clsx(
          "text-xs font-semibold tracking-[0.02em] text-[#1C1C17]",
        )}
      >
        {label}
      </p>

      <div className={clsx("flex", "flex-wrap", "gap-2")}>
        {options.map((option) => {
          const active = option === value;

          return (
            <button
              key={String(option)}
              type="button"
              role="radio"
              aria-checked={active}
              disabled={disabled}
              onClick={() => onChange(option)}
              className={clsx(
                "rounded-full border px-4 py-2 text-xs font-semibold tracking-[0.02em] transition duration-150",
                active
                  ? "border-ink bg-ink text-white shadow-sm"
                  : "border-outline-variant bg-surface-low text-[#1C1C17] hover:bg-[#F1EDE6]",
                disabled && "cursor-not-allowed opacity-50",
              )}
            >
              {formatOption(option)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
