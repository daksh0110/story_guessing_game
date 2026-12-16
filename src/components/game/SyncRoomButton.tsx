import { useState } from "react";
import clsx from "clsx";
import { motion } from "framer-motion";
import { syncRoomNow } from "@/services/roomService";

type SyncRoomButtonProps = {
  code: string;
  variant?: "primary" | "secondary" | "ghost" | "cabinet";
  className?: string;
  compact?: boolean;
};

export default function SyncRoomButton({
  code,
  variant = "ghost",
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
    <motion.button
      type="button"
      onClick={handleSync}
      disabled={syncing}
      whileHover={syncing ? undefined : { y: -1 }}
      whileTap={syncing ? undefined : { y: 2 }}
      transition={{ duration: 0.1 }}
      title="Sync players and room state with server"
      className={clsx(
        "inline-flex items-center justify-center gap-1.5 rounded-[12px] border-2 font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        variant === "cabinet"
          ? "border-light-on-primary-container/30 bg-light-secondary/60 text-light-on-primary shadow-[0_3px_0_0_#002717] hover:bg-light-secondary"
          : "border-warm-brown-light bg-light-surface-container-low text-light-on-surface shadow-[0_2px_0_0_#D6C5B3] hover:bg-light-surface-container",
        compact ? "px-3 py-1.5 text-[13px]" : "px-3.5 py-2 text-[13px]",
        className,
      )}
    >
      <span
        className={clsx(
          "material-symbols-outlined text-[17px]",
          syncing && "animate-spin text-success",
          justSynced && "text-success",
        )}
        aria-hidden="true"
      >
        {justSynced ? "check" : "sync"}
      </span>
      <span className={clsx(compact && "hidden sm:inline")}>
        {syncing ? "Syncing…" : justSynced ? "Synced" : compact ? "Sync" : "Sync room"}
      </span>
    </motion.button>
  );
}
