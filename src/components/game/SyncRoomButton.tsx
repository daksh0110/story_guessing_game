import { useState } from "react";
import clsx from "clsx";
import { syncRoomNow } from "@/services/roomService";

type SyncRoomButtonProps = {
  code: string;
  variant?: "primary" | "secondary" | "ghost";
  className?: string;
  compact?: boolean;
};

export default function SyncRoomButton({
  code,
  className,
  compact = false,
}: SyncRoomButtonProps) {
  const [syncing, setSyncing] = useState(false);
  const [justSynced, setJustSynced] = useState(false);

  const handleSync = async () => {
    if (syncing) return;
    setSyncing(true);
    setJustSynced(false);

    try {
      await syncRoomNow(code);
      setJustSynced(true);
      setTimeout(() => setJustSynced(false), 2000);
    } catch (err) {
      console.warn("Sync failed:", err);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleSync}
      disabled={syncing}
      title="Sync players and room state with server"
      className={clsx(
        "inline-flex items-center justify-center gap-1.5 rounded-full border border-[#C1C8C2]/70 bg-[#F7F3EB] font-semibold text-[#1C1C17] transition-colors hover:bg-[#F1EDE6] disabled:cursor-not-allowed disabled:opacity-50",
        compact ? "px-3 py-1.5 text-xs" : "px-3.5 py-2 text-xs",
        className,
      )}
    >
      <span
        className={clsx(
          "material-symbols-outlined text-base",
          syncing && "animate-spin text-[#006C48]",
          justSynced && "text-[#006C48]",
        )}
        aria-hidden="true"
      >
        {justSynced ? "check" : "sync"}
      </span>
      <span className={clsx(compact && "hidden sm:inline")}>
        {syncing ? "Syncing…" : justSynced ? "Synced" : compact ? "Sync" : "Sync room"}
      </span>
    </button>
  );
}
