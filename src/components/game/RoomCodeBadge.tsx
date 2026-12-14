import { useState } from "react";

type RoomCodeBadgeProps = {
  code: string;
};

export default function RoomCodeBadge({ code }: RoomCodeBadgeProps) {
  const [copied, setCopied] = useState(false);

  const copyInviteLink = async () => {
    const inviteUrl = `${window.location.origin}${window.location.pathname}#/join/${code}`;

    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard access is blocked on some non-secure (LAN) origins. The code is still on screen.
    }
  };

  return (
    <div className="flex shrink-0 flex-wrap items-center gap-3 rounded-[14px] border border-[#52B788]/30 bg-[#1B4332] px-3.5 py-2">
      <div>
        <span className="block text-[10px] font-bold uppercase tracking-[0.06em] text-[#86AF99]">
          Room code
        </span>
        <span
          aria-label={`Room code ${code.split("").join(" ")}`}
          className="font-mono text-xl font-bold leading-none tracking-[0.2em] text-[#F4A261] sm:text-2xl"
        >
          {code}
        </span>
      </div>

      <button
        type="button"
        onClick={copyInviteLink}
        className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#012D1D] transition-colors hover:bg-[#D8F3DC]"
      >
        <span className="material-symbols-outlined text-sm" aria-hidden="true">
          {copied ? "check" : "content_copy"}
        </span>
        <span>{copied ? "Copied" : "Copy invite"}</span>
      </button>
    </div>
  );
}
