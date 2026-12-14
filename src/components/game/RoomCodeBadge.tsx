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
    <article className="flex flex-col gap-3 rounded-[22px] bg-[#012D1D] p-4 text-white shadow-sm sm:p-5">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold leading-tight text-white">
            Invite friends
          </h2>
          <p className="mt-0.5 text-xs text-[#86AF99]">
            Share this with friends so they can join.
          </p>
        </div>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1B4332] text-[#52B788]">
          <span className="material-symbols-outlined text-lg" aria-hidden="true">
            key
          </span>
        </div>
      </header>

      <div className="flex flex-col gap-1">
        <span className="text-[11px] font-semibold text-white/80">
          Room code
        </span>
        <div
          aria-label={`Room code ${code.split("").join(" ")}`}
          className="w-full rounded-2xl border-2 border-[#52B788]/50 bg-white px-3 py-2.5 text-center font-mono text-2xl font-bold uppercase tracking-[0.28em] text-[#012D1D]"
        >
          {code}
        </div>
      </div>

      <button
        type="button"
        onClick={copyInviteLink}
        className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#D8F3DC] px-4 py-2 text-xs font-semibold text-[#012D1D] transition-colors hover:bg-[#92F7C3]"
      >
        <span className="material-symbols-outlined text-sm" aria-hidden="true">
          {copied ? "check" : "content_copy"}
        </span>
        <span>{copied ? "Invite link copied!" : "Copy invite link"}</span>
      </button>
    </article>
  );
}
