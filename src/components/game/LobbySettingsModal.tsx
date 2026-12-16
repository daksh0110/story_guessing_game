import { useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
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
import OptionGroup from "@/components/ui/OptionGroup";
import { ARCADE_EASE } from "@/constants/motion";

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
  const [prevSettings, setPrevSettings] = useState<RoomSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (
    prevSettings.category !== settings.category ||
    prevSettings.difficulty !== settings.difficulty ||
    prevSettings.maxPlayers !== settings.maxPlayers
  ) {
    setPrevSettings(settings);
    setCategory(settings.category);
    setDifficulty(settings.difficulty);
    setMaxPlayers(settings.maxPlayers);
  }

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
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="settings-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="settings-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end justify-center bg-light-primary/60 p-2 backdrop-blur-xs sm:items-center sm:p-4"
        >
          <motion.section
            key="settings-dialog"
            onClick={(event) => event.stopPropagation()}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.24, ease: ARCADE_EASE }}
            className="flex w-full max-w-lg flex-col gap-5 rounded-[24px] border-2 border-warm-brown bg-light-surface-container-lowest p-4 text-light-on-surface shadow-[0_8px_0_0_#7A5438,0_24px_48px_-12px_rgba(29,28,21,0.4)] sm:p-6"
          >
            <header className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] border-2 border-coral/30 bg-coral-container text-on-coral-container">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    settings
                  </span>
                </span>
                <div>
                  <h2
                    id="settings-modal-title"
                    className="font-headline text-[24px] leading-tight text-light-primary sm:text-[26px]"
                  >
                    Lobby settings
                  </h2>
                  <p className="text-[13px] font-medium text-light-on-surface-variant">
                    {isHost
                      ? "Update settings anytime before or between games."
                      : "Current room settings (Host only can edit)."}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] border-2 border-warm-brown-light bg-light-surface-container-low text-light-on-surface shadow-[0_2px_0_0_#D6C5B3] transition-colors hover:bg-light-surface-container active:translate-y-0.5"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </header>

            {!isHost && (
              <p className="rounded-[14px] border border-warm-brown-light bg-light-surface-container-low px-3.5 py-2 text-[13px] font-medium text-light-on-surface-variant">
                Only the lobby host can change these settings.
              </p>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-bold tracking-[0.3px] text-light-on-surface">
                  Story category
                </span>
                <select
                  id="modal-category"
                  value={category}
                  disabled={!isHost || saving}
                  onChange={(event) => setCategory(event.target.value as Category)}
                  className="w-full rounded-[14px] border-2 border-warm-brown-light bg-light-surface-container-low px-4 py-3 text-base font-medium text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-secondary-container disabled:cursor-not-allowed disabled:opacity-65"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </label>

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
                <p role="alert" className="text-[13px] font-bold text-error">
                  {error}
                </p>
              )}

              <footer className="grid grid-cols-3 gap-2.5 border-t-2 border-light-surface-container pt-4 sm:flex sm:items-center sm:justify-end">
                <Button
                  variant="ghost"
                  onClick={onClose}
                  disabled={saving}
                  className="col-span-1 py-2.5 sm:w-auto"
                >
                  {isHost ? "Cancel" : "Close"}
                </Button>
                {isHost && (
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={isHostAndReady || saving}
                    className="col-span-2 py-2.5 sm:w-auto"
                  >
                    {saving ? "Saving…" : "Save settings"}
                  </Button>
                )}
              </footer>
            </form>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
