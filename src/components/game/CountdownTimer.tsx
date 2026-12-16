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
        "inline-flex items-center gap-1.5 rounded-full border-2 px-3.5 py-1 font-mono text-[16px] font-normal tabular-nums sm:px-4 sm:py-1.5 sm:text-[18px]",
        urgent
          ? "motion-urgent border-on-coral-container bg-coral text-on-coral"
          : "border-light-primary bg-light-primary-container text-light-on-primary shadow-[0_3px_0_0_#002717]",
      )}
    >
      <span
        className={clsx(
          "material-symbols-outlined text-[18px]",
          urgent ? "text-on-coral" : "text-accent",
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
