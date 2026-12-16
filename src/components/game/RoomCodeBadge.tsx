import { useState } from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";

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
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard access is blocked on some non-secure (LAN) origins. The code is still on screen.
    }
  };

  return (
    <Card variant="cabinet" className="flex flex-col gap-4">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-headline text-[24px] leading-tight text-light-on-primary sm:text-[26px]">
            Invite friends
          </h2>
          <p className="mt-0.5 text-[13px] font-medium text-light-on-primary-container">
            Share this with friends so they can join.
          </p>
        </div>
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] border border-light-on-primary-container/25 bg-light-secondary/40 text-accent">
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            key
          </span>
        </span>
      </header>

      <div className="flex flex-col gap-1">
        <span className="text-[11px] font-bold uppercase tracking-[0.5px] text-light-on-primary-container">
          Room code
        </span>
        <div
          aria-label={`Room code ${code.split("").join(" ")}`}
          className="w-full rounded-[14px] border-2 border-warm-brown-light bg-light-surface-bright px-4 py-3 text-center font-mono text-[28px] leading-8 tracking-[4px] tabular-nums text-light-primary shadow-[inset_0_3px_6px_rgba(29,28,21,0.1)]"
        >
          {code}
        </div>
      </div>

      <Button
        variant="mint"
        block
        size="md"
        onClick={copyInviteLink}
        className="py-2.5 text-[13px]"
      >
        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
          {copied ? "check" : "content_copy"}
        </span>
        <span>{copied ? "Invite link copied!" : "Copy invite link"}</span>
      </Button>
    </Card>
  );
}
