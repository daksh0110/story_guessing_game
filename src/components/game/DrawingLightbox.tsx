import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Stroke } from "@/types/drawing";
import Button from "@/components/ui/Button";
import StrokePreview from "@/components/ui/drawing/StrokePreview";
import { ARCADE_EASE } from "@/constants/motion";

export type LightboxDrawing = {
  name: string;
  strokes?: Stroke[];
  caption?: string;
};

type DrawingLightboxProps = {
  drawing: LightboxDrawing | null;
  onClose: () => void;
};

export default function DrawingLightbox({ drawing, onClose }: DrawingLightboxProps) {
  useEffect(() => {
    if (!drawing) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawing, onClose]);

  return (
    <AnimatePresence>
      {drawing && (
        <motion.div
          key="lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`${drawing.name}'s drawing`}
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-light-primary/65 p-4 backdrop-blur-xs"
        >
          <motion.div
            key="lightbox-panel"
            onClick={(event) => event.stopPropagation()}
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.22, ease: ARCADE_EASE }}
            className="w-full max-w-3xl space-y-4 rounded-[24px] border-2 border-warm-brown bg-light-surface-container-lowest p-4 shadow-[0_8px_0_0_#7A5438,0_24px_48px_-12px_rgba(29,28,21,0.45)] sm:p-6"
          >
            <div className="aspect-[4/3] w-full overflow-hidden rounded-[18px] border-2 border-warm-brown-light bg-light-surface-bright">
              <StrokePreview
                strokes={drawing.strokes ?? []}
                label={`${drawing.name}'s drawing`}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="truncate font-headline text-[24px] leading-tight text-light-primary">
                  {drawing.name}
                </p>
                {drawing.caption && (
                  <p className="text-[14px] font-medium text-light-on-surface-variant">
                    “{drawing.caption}”
                  </p>
                )}
              </div>

              <Button variant="ghost" size="sm" onClick={onClose}>
                Close
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
