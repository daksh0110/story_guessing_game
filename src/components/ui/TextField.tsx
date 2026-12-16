import clsx from "clsx";
import { useId, type InputHTMLAttributes } from "react";

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  error?: string | null;
  labelClassName?: string;
  darkSurface?: boolean;
};

export default function TextField({
  label,
  hint,
  error,
  id,
  className,
  labelClassName,
  darkSurface = false,
  ...inputProps
}: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={inputId}
        className={clsx(
          "block text-[13px] font-bold tracking-[0.3px]",
          darkSurface ? "text-light-on-primary" : "text-light-on-surface",
          labelClassName,
        )}
      >
        {label}
      </label>

      <input
        id={inputId}
        aria-invalid={Boolean(error)}
        className={clsx(
          "w-full rounded-[14px] border-2 bg-light-surface-bright px-4 py-3 text-base font-medium text-light-on-surface shadow-[inset_0_2px_4px_rgba(29,28,21,0.08)] outline-none transition placeholder:text-light-outline focus:border-accent focus:ring-2 focus:ring-accent/40",
          error ? "border-error" : "border-warm-brown-light",
          className,
        )}
        {...inputProps}
      />

      {error ? (
        <p
          role="alert"
          className={clsx(
            "text-xs font-bold sm:text-sm",
            darkSurface ? "text-error-container" : "text-error",
          )}
        >
          {error}
        </p>
      ) : hint ? (
        <p
          className={clsx(
            "text-xs",
            darkSurface ? "text-light-on-primary-container" : "text-light-on-surface-variant",
          )}
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
}
