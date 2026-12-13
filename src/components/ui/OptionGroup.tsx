import clsx from "clsx";
import { useId } from "react";

type OptionGroupProps<T extends string | number> = {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  formatOption?: (option: T) => string;
  disabled?: boolean;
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
      <p id={labelId} className="text-sm font-semibold">
        {label}
      </p>

      <div className="flex flex-wrap gap-2">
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
                "rounded-xl border px-4 py-2.5 text-sm font-bold transition duration-200",
                active
                  ? "border-ink bg-ink text-sun shadow-md shadow-ink/10"
                  : "border-ink/10 bg-white text-muted hover:border-teal/50 hover:text-ink",
                disabled && "cursor-not-allowed opacity-50 hover:border-ink/15",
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
