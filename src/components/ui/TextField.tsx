import clsx from "clsx";
import { useId, type InputHTMLAttributes } from "react";

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  error?: string | null;
  labelClassName?: string;
};

export default function TextField({
  label,
  hint,
  error,
  id,
  className,
  labelClassName,
  ...inputProps
}: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={inputId}
        className={clsx("block text-xs font-semibold tracking-[0.02em]", labelClassName)}
      >
        {label}
      </label>

      <input
        id={inputId}
        aria-invalid={Boolean(error)}
        className={clsx(
          "w-full rounded-2xl border bg-white px-4 py-3 text-base text-[#1C1C17] outline-none transition placeholder:text-[#717973] focus:border-[#52B788] focus:ring-2 focus:ring-[#52B788]/40",
          error ? "border-[#C23E2D]" : "border-[#C1C8C2]",
          className,
        )}
        {...inputProps}
      />

      {error ? (
        <p role="alert" className="text-xs font-semibold text-[#FFDAD6] sm:text-sm">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-[#414844]">{hint}</p>
      ) : null}
    </div>
  );
}
