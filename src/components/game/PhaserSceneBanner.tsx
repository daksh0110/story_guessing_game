import { useEffect, useRef } from "react";
import Phaser from "phaser";
import { waitForUiFonts } from "@/utils/uiFonts";

type BannerVariant =
  | "create"
  | "join"
  | "lobby"
  | "reveal"
  | "gallery"
  | "leaderboard"
  | "profile";

type Props = {
  variant: BannerVariant;
  title: string;
  subtitle: string;
  detail?: string;
  accent?: "gold" | "mint" | "coral";
};

const THEMES: Record<
  BannerVariant,
  { emoji: string; tag: string; color: number }
> = {
  create: { emoji: "🎨", tag: "BUILD YOUR PARTY", color: 0xf4a261 },
  join: { emoji: "🎟️", tag: "YOUR INVITATION AWAITS", color: 0x52b788 },
  lobby: { emoji: "🎉", tag: "THE PARTY IS GATHERING", color: 0xf4a261 },
  reveal: { emoji: "📖", tag: "THE BIG REVEAL", color: 0xc23e2d },
  gallery: { emoji: "🖼️", tag: "YOUR WOODLAND SKETCHBOOK", color: 0x52b788 },
  leaderboard: { emoji: "🏆", tag: "WOODLAND CUP", color: 0xf4a261 },
  profile: { emoji: "🦊", tag: "YOUR STORY SO FAR", color: 0x52b788 },
};

export default function PhaserSceneBanner({
  variant,
  title,
  subtitle,
  detail,
  accent,
}: Props) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const parent = host.current;
    if (!parent) return;

    const theme = THEMES[variant];
    const accentColor =
      accent === "coral"
        ? 0xc23e2d
        : accent === "mint"
          ? 0x52b788
          : theme.color;

    class BannerScene extends Phaser.Scene {
      private bg?: Phaser.GameObjects.Graphics;
      private items: Phaser.GameObjects.GameObject[] = [];

      constructor() {
        super({ key: `phaser-banner-${variant}` });
      }

      create() {
        this.cameras.main.setBackgroundColor("#012d1d");
        this.bg = this.add.graphics();
        this.relayout();
        this.scale.on("resize", () => this.relayout());
      }

      private relayout() {
        if (!this.bg) return;
        this.items.forEach((obj) => obj.destroy());
        this.items = [];
        this.bg.clear();

        const w = Math.max(260, this.scale.width);
        const h = Math.max(116, this.scale.height);
        const compact = w < 520;
        const padX = compact ? 16 : 24;

        this.bg.fillStyle(0x012d1d, 1).fillRoundedRect(0, 0, w, h, 20);
        this.bg
          .fillStyle(accentColor, 0.14)
          .fillCircle(w - (compact ? 26 : 44), h * 0.48, Math.min(h * 0.72, 90));

        for (let i = 0; i < 14; i++) {
          const cx = ((i * 73 + 19) % Math.max(20, w - 24)) + 12;
          const cy = ((i * 37 + 11) % Math.max(20, h - 24)) + 12;
          this.bg
            .fillStyle([0xf4a261, 0xc23e2d, 0x52b788][i % 3], 0.55)
            .fillCircle(cx, cy, i % 4 === 0 ? 2.5 : 1.5);
        }

        const textMaxW = w - padX * 2 - (compact ? 54 : 88);

        this.items.push(
          this.add.text(padX, compact ? 14 : 18, theme.tag, {
            fontFamily: "Plus Jakarta Sans, sans-serif",
            fontSize: compact ? "10px" : "11px",
            fontStyle: "bold",
            color: "#86AF99",
          }),
        );

        const titleObj = this.add.text(padX, compact ? 32 : 38, title, {
          fontFamily: "Fredoka, sans-serif",
          fontSize: compact ? "20px" : "28px",
          fontStyle: "bold",
          color: "#FFFFFF",
          wordWrap: { width: textMaxW },
        });
        this.items.push(titleObj);

        const subY = Math.min(h - (detail ? 42 : 28), (compact ? 34 : 42) + titleObj.height + 4);
        this.items.push(
          this.add.text(padX, subY, subtitle, {
            fontFamily: "Plus Jakarta Sans, sans-serif",
            fontSize: compact ? "11px" : "13px",
            color: "#D8F3DC",
            wordWrap: { width: textMaxW },
          }),
        );

        if (detail) {
          this.items.push(
            this.add.text(padX, h - 22, detail, {
              fontFamily: "Geist Mono, monospace",
              fontSize: "10px",
              color: "#F4A261",
            }),
          );
        }

        this.items.push(
          this.add
            .text(w - (compact ? 32 : 50), h / 2, theme.emoji, {
              fontSize: compact ? "30px" : "44px",
            })
            .setOrigin(0.5),
        );
      }
    }

    let disposed = false;
    let game: Phaser.Game | undefined;

    void waitForUiFonts().then(() => {
      if (disposed || !parent.isConnected) return;
      game = new Phaser.Game({
        type: Phaser.CANVAS,
        parent,
        backgroundColor: "#012d1d",
        scale: {
          mode: Phaser.Scale.RESIZE,
          autoCenter: Phaser.Scale.CENTER_BOTH,
          width: parent.clientWidth || 900,
          height: parent.clientHeight || 132,
        },
        scene: [BannerScene],
        render: { antialias: true, roundPixels: true },
        banner: false,
      });
    });

    return () => {
      disposed = true;
      game?.destroy(true);
    };
  }, [variant, title, subtitle, detail, accent]);

  return (
    <div
      ref={host}
      className="h-[126px] w-full overflow-hidden rounded-[22px] bg-[#012D1D] shadow-sm sm:h-[138px] [&>canvas]:block [&>canvas]:h-full [&>canvas]:w-full"
      aria-label={title}
    />
  );
}
