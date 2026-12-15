import { useEffect, useRef } from "react";
import Phaser from "phaser";
import type { Stroke } from "@/types/drawing";
import { waitForUiFonts } from "@/utils/uiFonts";

export type RevealCard = {
  name: string;
  caption?: string;
  strokes?: Stroke[];
};

type Props = {
  cards: RevealCard[];
  onOpenCard?: (card: RevealCard) => void;
};

const TINTS = [0xd8f3dc, 0xfff1d6, 0xf7f3eb];

export default function PhaserRevealBoard({ cards, onOpenCard }: Props) {
  const mount = useRef<HTMLDivElement>(null);
  const data = useRef({ cards, onOpenCard });
  const gameRef = useRef<Phaser.Game | null>(null);
  data.current = { cards, onOpenCard };

  useEffect(() => {
    const parent = mount.current;
    if (!parent) return;

    const calcHeight = (w: number, count: number) => {
      const cols = w < 600 ? 1 : 2;
      const rows = Math.max(1, Math.ceil(Math.max(1, count) / cols));
      const gap = 12;
      const cardH = w < 600 ? 184 : 196;
      return gap + rows * (cardH + gap);
    };

    class RevealScene extends Phaser.Scene {
      private g?: Phaser.GameObjects.Graphics;
      private items: Phaser.GameObjects.GameObject[] = [];

      constructor() {
        super({ key: "phaser-reveal-board" });
      }

      create() {
        this.cameras.main.setBackgroundColor("#012d1d");
        this.g = this.add.graphics();
        this.relayout();
        this.scale.on("resize", () => this.relayout());
        this.events.on("refresh", this.relayout, this);
      }

      private relayout() {
        if (!this.g) return;
        this.items.forEach((obj) => obj.destroy());
        this.items = [];
        this.g.clear();

        const w = Math.max(260, this.scale.width);
        const list = data.current.cards;
        const cols = w < 600 ? 1 : 2;
        const gap = 12;
        const cardW = (w - gap * (cols + 1)) / cols;
        const cardH = w < 600 ? 184 : 196;
        const totalH = calcHeight(w, list.length);

        if (Math.abs(this.scale.height - totalH) > 2) {
          this.scale.resize(w, totalH);
        }

        if (list.length === 0) {
          this.items.push(
            this.add
              .text(w / 2, totalH / 2, "Waiting for artists' panels…", {
                fontFamily: "Plus Jakarta Sans, sans-serif",
                fontSize: "13px",
                color: "#D8F3DC",
              })
              .setOrigin(0.5),
          );
          return;
        }

        list.forEach((card, index) => {
          const col = index % cols;
          const row = Math.floor(index / cols);
          const x = gap + col * (cardW + gap);
          const y = gap + row * (cardH + gap);

          this.g
            ?.fillStyle(0xffffff, 1)
            .fillRoundedRect(x, y, cardW, cardH, 16);
          const bgTint = TINTS[index % TINTS.length];
          this.g
            ?.fillStyle(bgTint, 1)
            .fillRoundedRect(x + 8, y + 8, cardW - 16, cardH - 58, 12);

          const area = {
            x: x + 12,
            y: y + 12,
            w: cardW - 24,
            h: cardH - 66,
          };

          (card.strokes ?? []).forEach((stroke) => {
            if (!stroke.points.length) return;
            const color =
              stroke.tool === "eraser"
                ? bgTint
                : Number.parseInt(stroke.color.replace("#", ""), 16);
            const lw = Math.max(1.2, stroke.size * area.w);
            this.g?.lineStyle(lw, color, 1);

            if (stroke.points.length === 1) {
              const [px, py] = stroke.points[0];
              this.g
                ?.fillStyle(color, 1)
                .fillCircle(area.x + px * area.w, area.y + py * area.w, lw / 2);
              return;
            }

            this.g?.beginPath();
            stroke.points.forEach(([px, py], i) => {
              const xx = area.x + px * area.w;
              const yy = area.y + py * area.w;
              if (i === 0) this.g?.moveTo(xx, yy);
              else this.g?.lineTo(xx, yy);
            });
            this.g?.strokePath();
          });

          this.items.push(
            this.add.text(x + 12, y + cardH - 44, card.name, {
              fontFamily: "Fredoka, sans-serif",
              fontSize: "14px",
              fontStyle: "bold",
              color: "#012D1D",
            }),
          );

          const captionText = card.caption ?? "Secret scene";
          const maxChars = Math.max(20, Math.floor((cardW - 24) / 6));
          const trimmed =
            captionText.length > maxChars
              ? `${captionText.slice(0, maxChars - 1)}…`
              : captionText;

          this.items.push(
            this.add.text(x + 12, y + cardH - 24, trimmed, {
              fontFamily: "Plus Jakarta Sans, sans-serif",
              fontSize: "10px",
              color: "#414844",
            }),
          );

          if (card.strokes && data.current.onOpenCard) {
            const zone = this.add
              .zone(x + cardW / 2, y + cardH / 2, cardW, cardH)
              .setInteractive({ useHandCursor: true })
              .on("pointerdown", () => data.current.onOpenCard?.(card));
            this.items.push(zone);
          }
        });
      }
    }

    const initialW = parent.clientWidth || 720;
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
          width: initialW,
          height: calcHeight(initialW, cards.length),
        },
        scene: [RevealScene],
        render: { antialias: true, roundPixels: true },
        banner: false,
      });
      gameRef.current = game;
    });

    return () => {
      disposed = true;
      gameRef.current = null;
      game?.destroy(true);
    };
  }, []);

  useEffect(() => {
    const game = gameRef.current;
    if (game?.scene.isActive("phaser-reveal-board")) {
      game.scene.getScene("phaser-reveal-board").events.emit("refresh");
    }
  }, [cards]);

  return (
    <div
      ref={mount}
      className="w-full overflow-hidden rounded-[20px] bg-[#012D1D] p-1.5 shadow-sm [&>canvas]:block [&>canvas]:w-full"
      aria-label="Phaser-rendered comic reveal panels"
    />
  );
}
