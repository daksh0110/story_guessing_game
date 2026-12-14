import type { Stroke } from "@/types/drawing";
import StrokePreview from "@/components/ui/drawing/StrokePreview";
import clsx from "clsx";

type DrawingTileProps = {
  name: string;
  strokes?: Stroke[];
  caption?: string;
  badge?: string;
  placeholder: string;
  onOpen?: () => void;
};

/** One artist's drawing in a grid. Pass `onOpen` to make it clickable. */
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
      <span className="block aspect-[5/3] w-full overflow-hidden border-b border-[#C1C8C2]/40 bg-white">
        {strokes ? (
          <StrokePreview strokes={strokes} label={`${name}'s drawing`} />
        ) : (
          <span className="flex h-full items-center justify-center bg-[#F7F3EB] p-4 text-center text-xs font-medium text-[#414844]">
            {placeholder}
          </span>
        )}
      </span>

      <span className="block space-y-1 p-3">
        <span className="flex items-center justify-between gap-2">
          <span className="flex min-w-0 items-center gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#012D1D] text-[11px] font-bold text-[#D8F3DC]">
              {initial}
            </span>
            <span className="truncate text-sm font-semibold text-[#012D1D]">
              {name}
            </span>
          </span>
          {badge && (
            <span className="shrink-0 rounded-full bg-[#D8F3DC] px-2.5 py-0.5 text-[11px] font-semibold text-[#006C48]">
              {badge}
            </span>
          )}
        </span>

        {caption && (
          <span className="block text-xs leading-[18px] text-[#1C1C17]">
            “{caption}”
          </span>
        )}
      </span>
    </>
  );

  return (
    <article
      className={clsx(
        "overflow-hidden rounded-[20px] border border-[#C1C8C2]/60 bg-white shadow-sm transition-all duration-150",
        onOpen && "hover:-translate-y-0.5 hover:border-[#006C48]/40 hover:shadow-md",
      )}
    >
      {onOpen ? (
        <button
          type="button"
          onClick={onOpen}
          className="block w-full text-left transition hover:bg-[#FDF9F1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#012D1D]"
        >
          {content}
        </button>
      ) : (
        content
      )}
    </article>
  );
}
