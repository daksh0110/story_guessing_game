import { useState, type FormEvent, useEffect } from "react";
import { createPortal } from "react-dom";
import clsx from "clsx";
import type { Category, Difficulty, Player, RoomSettings } from "@/types/game";
import {
  CATEGORIES,
  DIFFICULTIES,
  MAX_PLAYER_OPTIONS,
  DRAW_SECONDS_BY_DIFFICULTY,
} from "@/constants/game";
import { updateRoomSettings } from "@/services/roomService";
import { getErrorMessage } from "@/utils/errors";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import OptionGroup from "@/components/ui/OptionGroup";
import Icon from "@/components/ui/Icon";
import settingsIcon from "@/assets/svgs/icon-settings.svg";

type LobbySettingsModalProps = {
  isOpen: boolean;
  onClose: () => void;
  roomCode: string;
  settings: RoomSettings;
  isHost: boolean;
  playerData?: Player;
};

export default function LobbySettingsModal({
  isOpen,
  onClose,
  roomCode,
  settings,
  isHost,
  playerData,
}: LobbySettingsModalProps) {
  const [category, setCategory] = useState<Category>(settings.category);
  const [difficulty, setDifficulty] = useState<Difficulty>(settings.difficulty);
  const [maxPlayers, setMaxPlayers] = useState<number>(settings.maxPlayers);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Keep local state in sync if settings update from external changes
  useEffect(() => {
    setCategory(settings.category);
    setDifficulty(settings.difficulty);
    setMaxPlayers(settings.maxPlayers);
  }, [settings]);

  if (!isOpen) return null;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!isHost) return;

    setSaving(true);
    setError(null);

    try {
      await updateRoomSettings(roomCode, {
        category,
        difficulty,
        maxPlayers,
      });
      onClose();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const isHostAndReady = isHost && playerData?.ready;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      className={clsx(
        "fixed",
        "inset-0",
        "z-50",
        "flex",
        "items-center",
        "justify-center",
        "bg-ink/50",
        "backdrop-blur-sm",
        "p-4",
      )}
    >
      <div
        className={clsx(
          "w-full",
          "max-w-lg",
          "animate-in",
          "fade-in",
          "zoom-in-95",
          "duration-150",
        )}
      >
        <Card className={clsx("space-y-6", "border-0", "shadow-2xl")}>
          <div
            className={clsx("flex", "items-start", "justify-between", "gap-4")}
          >
            <div className={clsx("flex", "items-center", "gap-3")}>
              <span
                className={clsx(
                  "flex",
                  "h-10",
                  "w-10",
                  "shrink-0",
                  "items-center",
                  "justify-center",
                  "rounded-xl",
                  "bg-sun/40",
                  "text-ink",
                )}
              >
                <Icon
                  src={settingsIcon}
                  alt=""
                  className={clsx("h-5", "w-5")}
                />
              </span>
              <div>
                <h2
                  id="settings-modal-title"
                  className={clsx(
                    "font-display",
                    "text-xl",
                    "font-bold",
                    "sm:text-2xl",
                  )}
                >
                  Lobby settings
                </h2>
                <p className={clsx("text-sm", "text-muted")}>
                  {isHost
                    ? "Update settings anytime before or between games."
                    : "Current room settings (Host only can edit)."}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className={clsx(
                "rounded-lg",
                "p-1.5",
                "text-muted",
                "hover:bg-paper",
                "hover:text-ink",
                "focus-visible:outline-2",
                "focus-visible:outline-teal",
              )}
            >
              ✕
            </button>
          </div>

          {!isHost && (
            <p
              className={clsx(
                "rounded-xl",
                "bg-paper",
                "px-3",
                "py-2",
                "text-xs",
                "font-medium",
                "text-muted",
              )}
            >
              Only the lobby host can change these settings.
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label
                htmlFor="modal-category"
                className={clsx("block", "text-sm", "font-semibold")}
              >
                Story category
              </label>
              <select
                id="modal-category"
                value={category}
                disabled={!isHost || saving}
                onChange={(event) =>
                  setCategory(event.target.value as Category)
                }
                className={clsx(
                  "w-full rounded-2xl border border-ink/10 bg-white px-4 py-3.5 text-base font-semibold transition",
                  "focus-visible:outline-3 focus-visible:outline-teal disabled:cursor-not-allowed disabled:bg-paper",
                )}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <OptionGroup
              label="Drawing difficulty"
              options={DIFFICULTIES}
              value={difficulty}
              disabled={!isHost || saving}
              formatOption={(d) => `${d} (${DRAW_SECONDS_BY_DIFFICULTY[d]}s)`}
              onChange={(d) => setDifficulty(d)}
            />

            <OptionGroup
              label="Max players"
              options={MAX_PLAYER_OPTIONS}
              value={maxPlayers}
              disabled={!isHost || saving}
              formatOption={(num) => `${num} players`}
              onChange={(num) => setMaxPlayers(num)}
            />

            {error && (
              <p
                role="alert"
                className={clsx("text-sm", "font-medium", "text-coral-dark")}
              >
                {error}
              </p>
            )}

            <div
              className={clsx(
                "flex",
                "items-center",
                "justify-end",
                "gap-3",
                "pt-2",
              )}
            >
              <Button variant="ghost" onClick={onClose} disabled={saving}>
                {isHost ? "Cancel" : "Close"}
              </Button>
              {isHost && (
                <Button type="submit" disabled={isHostAndReady || saving}>
                  {saving ? "Saving…" : "Save settings"}
                </Button>
              )}
            </div>
          </form>
        </Card>
      </div>
    </div>,
    document.body,
  );
}
