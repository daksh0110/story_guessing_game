import { useState } from "react";
import clsx from "clsx";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import refreshIcon from "@/assets/svgs/icon-refresh.svg";
import checkIcon from "@/assets/svgs/icon-check.svg";
import { syncRoomNow } from "@/services/roomService";

type SyncRoomButtonProps = {
  code: string;
  variant?: "primary" | "secondary" | "ghost";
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
    <Button
      variant={variant}
      onClick={handleSync}
      disabled={syncing}
      title="Sync players and room state with server"
      className={clsx(
        "transition-all duration-200",
        compact ? "px-3 py-1.5 text-xs sm:text-sm" : "px-4 py-2 text-sm",
        className,
      )}
    >
      <Icon
        src={justSynced ? checkIcon : refreshIcon}
        alt="Sync"
        className={clsx(
          "h-4 w-4",
          syncing && "animate-spin text-teal-dark",
          justSynced && "text-teal-dark",
        )}
      />
      <span>
        {syncing ? "Syncing…" : justSynced ? "Synced!" : compact ? "Sync" : "Sync room"}
      </span>
    </Button>
  );
}
