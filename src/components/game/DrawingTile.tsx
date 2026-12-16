import clsx from "clsx";
import { motion } from "framer-motion";
import type { Stroke } from "@/types/drawing";
import StrokePreview from "@/components/ui/drawing/StrokePreview";

type DrawingTileProps = {
  name: string;
  strokes?: Stroke[];
  caption?: string;
  badge?: string;
  placeholder: string;
  onOpen?: () => void;
};

/** One artist's drawing in an arcade panel card. Pass `onOpen` to make it clickable. */
export default function DrawingTile({
  name,
  strokes,
  caption,
  badge,
  placeholder,
  onOpen,
}: DrawingTileProps) {
  const initial = name.trim().charAt(0).toUpperCase() || "?";

  const content = (
    <>
      <span className="block aspect-[4/3] w-full overflow-hidden border-b-2 border-light-surface-container bg-light-surface-bright">
        {strokes ? (
          <StrokePreview strokes={strokes} label={`${name}'s drawing`} />
        ) : (
          <span className="flex h-full items-center justify-center bg-light-surface-container-low p-4 text-center text-[13px] font-medium text-light-on-surface-variant">
            {placeholder}
          </span>
        )}
      </span>

      <span className="block space-y-1 bg-light-surface-container-low px-3.5 py-2.5">
        <span className="flex items-center justify-between gap-2">
          <span className="flex min-w-0 items-center gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-light-primary-container text-[11px] font-bold text-light-on-primary">
              {initial}
            </span>
            <span className="truncate text-[13px] font-bold text-light-on-surface">
              {name}
            </span>
          </span>
          {badge && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-success/30 bg-success-container px-2.5 py-0.5 text-[11px] font-bold text-on-success-container">
              {badge === "Live" && (
                <span className="h-1.5 w-1.5 rounded-full bg-success" />
              )}
              <span>{badge}</span>
            </span>
          )}
        </span>

        {caption && (
          <span className="block text-[12px] font-medium leading-[17px] text-light-on-surface-variant">
            “{caption}”
          </span>
        )}
      </span>
    </>
  );

  return (
    <motion.article
      whileHover={onOpen ? { y: -3 } : undefined}
      transition={{ duration: 0.16 }}
      className={clsx(
        "overflow-hidden rounded-[20px] border-2 border-warm-brown bg-light-surface-bright shadow-[0_4px_0_0_#D6C5B3]",
        onOpen && "cursor-pointer",
      )}
    >
      {onOpen ? (
        <button
          type="button"
          onClick={onOpen}
          className="block w-full text-left focus-visible:outline-2 focus-visible:outline-light-primary"
        >
          {content}
        </button>
      ) : (
        content
      )}
    </motion.article>
  );
}
