import { useState } from "react";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import copyIcon from "@/assets/svgs/icon-copy.svg";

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
    <div className="motion-card flex flex-wrap items-center justify-between gap-4 rounded-[1.5rem] bg-ink px-5 py-5 text-white shadow-lg shadow-ink/10 sm:px-6">
      <div>
        <p className="text-[10px] font-extrabold uppercase tracking-[.24em] text-white/55">Room code</p>
        <p
          aria-label={`Room code ${code.split("").join(" ")}`}
          className="font-display text-4xl font-bold tracking-[0.28em] text-sun sm:text-5xl"
        >
          {code}
        </p>
      </div>

      <Button variant="ghost" onClick={copyInviteLink}>
        <Icon src={copyIcon} />
        {copied ? "Link copied" : "Copy invite link"}
      </Button>
    </div>
  );
}
