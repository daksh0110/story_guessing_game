import clsx from "clsx";

type CountdownTimerProps = {
  seconds: number;
};

const URGENT_THRESHOLD_SECONDS = 10;

export default function CountdownTimer({ seconds }: CountdownTimerProps) {
  const minutes = Math.floor(seconds / 60);
  const remainder = String(seconds % 60).padStart(2, "0");
  const urgent = seconds <= URGENT_THRESHOLD_SECONDS;

  return (
    <div
      role="timer"
      aria-label={`${seconds} seconds left`}
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 font-mono text-base font-semibold tabular-nums text-white shadow-sm",
        urgent ? "motion-urgent bg-[#C23E2D]" : "bg-[#012D1D]",
      )}
    >
      <span
        className={clsx(
          "material-symbols-outlined text-lg",
          urgent ? "text-white" : "text-[#52B788]",
        )}
        aria-hidden="true"
      >
        timer
      </span>
      <span>
        {minutes}:{remainder}
      </span>
    </div>
  );
}
