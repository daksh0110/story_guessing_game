import { useEffect, useRef, useState, type FormEvent } from "react";
import Phaser from "phaser";
import { useSession } from "@/hooks/useSession";
import { navigateTo } from "@/hooks/useHashRoute";
import { validateUsername } from "@/utils/validation";
import { USERNAME_MAX_LENGTH } from "@/constants/game";
import { waitForUiFonts } from "@/utils/uiFonts";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";

const HOW_IT_WORKS = [
  {
    text: "Artists each get one secret scene card and draw only their panel.",
    badgeClass: "bg-[#012D1D] text-white",
  },
  {
    text: "Guessers watch the comic come together live, without seeing prompts.",
    badgeClass: "bg-[#006C48] text-white",
  },
  {
    text: "Everyone reveals the real scenes and scores how close the guess came.",
    badgeClass: "bg-[#FFF1D6] text-[#4F0E00] border border-[#F4A261]",
  },
];

function PhaserWoodlandStage() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const parent = mountRef.current;
    if (!parent) return;

    class WoodlandStageScene extends Phaser.Scene {
      private bg?: Phaser.GameObjects.Graphics;
      private items: Phaser.GameObjects.GameObject[] = [];
      private mascots: Phaser.GameObjects.Text[] = [];

      constructor() {
        super({ key: "woodland-stage" });
      }

      create() {
        this.cameras.main.setBackgroundColor("#012d1d");
        this.bg = this.add.graphics();
        this.relayout();
        this.scale.on("resize", () => this.relayout());
      }

      private relayout() {
        if (!this.bg) return;
        this.items.forEach((o) => o.destroy());
        this.items = [];
        this.mascots = [];
        this.bg.clear();

        const w = Math.max(260, this.scale.width);
        const h = Math.max(180, this.scale.height);
        const compact = w < 440;

        this.bg.fillStyle(0x012d1d, 1).fillRoundedRect(0, 0, w, h, 24);
        this.bg
          .fillStyle(0xf4a261, 0.14)
          .fillCircle(w * 0.5, h * 0.44, Math.min(w, h) * 0.38);

        for (let i = 0; i < 22; i++) {
          const cx = ((i * 79 + 21) % Math.max(20, w - 24)) + 12;
          const cy = ((i * 47 + 15) % Math.max(20, h - 24)) + 12;
          this.bg
            .fillStyle([0xf4a261, 0xc23e2d, 0x52b788][i % 3], 0.65)
            .fillCircle(cx, cy, i % 4 === 0 ? 3 : 1.6);
        }

        const cx = w / 2;
        const cy = h * 0.45;
        const spread = compact ? 64 : 88;
        const radius = compact ? 30 : 38;

        const badges = [
          { x: cx - spread, y: cy + 6, color: 0xf4a261, emoji: "🦊" },
          { x: cx, y: cy - 8, color: 0xc23e2d, emoji: "🐸" },
          { x: cx + spread, y: cy + 6, color: 0x52b788, emoji: "🐱" },
        ];

        badges.forEach((b, idx) => {
          this.bg?.fillStyle(b.color, 1).fillCircle(b.x, b.y, radius);
          const emojiObj = this.add
            .text(b.x, b.y, b.emoji, {
              fontSize: compact ? "30px" : "38px",
            })
            .setOrigin(0.5);

          this.tweens.add({
            targets: emojiObj,
            y: b.y - 6,
            duration: 1300 + idx * 220,
            yoyo: true,
            repeat: -1,
            ease: "Sine.easeInOut",
          });

          this.items.push(emojiObj);
          this.mascots.push(emojiObj);
        });

        this.items.push(
          this.add
            .text(cx, h - 24, "2–8 PLAYERS · LIVE SKETCHING · INSTANT REVEAL", {
              fontFamily: "Geist Mono, monospace",
              fontSize: compact ? "9px" : "10px",
              fontStyle: "bold",
              color: "#D8F3DC",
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
          width: parent.clientWidth || 560,
          height: parent.clientHeight || 220,
        },
        scene: [WoodlandStageScene],
        render: { antialias: true, roundPixels: true },
        banner: false,
      });
    });

    return () => {
      disposed = true;
      game?.destroy(true);
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="h-[190px] w-full overflow-hidden rounded-[24px] bg-[#012D1D] shadow-sm sm:h-[220px] [&>canvas]:block [&>canvas]:h-full [&>canvas]:w-full"
      aria-label="StoryFrames woodland party stage"
    />
  );
}

export default function PhaserPartyHome() {
  const { username, setUsername } = useSession();
  const [draftName, setDraftName] = useState(username);
  const [error, setError] = useState<string | null>(null);

  const continueTo = (path: string) => {
    const validationError = validateUsername(draftName);

    if (validationError) {
      setError(validationError);
      return;
    }

    setUsername(draftName);
    navigateTo(path);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    continueTo("/create");
  };

  return (
    <div className="app-screen grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
      <section className="flex flex-col gap-5 lg:col-span-6">
        <div className="inline-flex items-center gap-2 self-start rounded-full border border-[#52B788]/40 bg-[#D8F3DC] px-3.5 py-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#006C48]" />
          <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#012D1D]">
            A party game for drawers &amp; detectives
          </span>
        </div>

        <div className="flex flex-col gap-3">
          <h1 className="font-display text-[32px] font-bold leading-[38px] tracking-[-0.025em] text-[#012D1D] md:text-[50px] md:leading-[56px]">
            One story. A thousand ways to draw it.
          </h1>
          <p className="max-w-prose text-sm leading-6 text-[#414844] sm:text-base">
            Teams split between sketchpad and detective desk. Artists draw their
            secret scene card blind, and guessers piece the whole comic together
            from the drawings alone.
          </p>
        </div>

        <ol className="grid grid-cols-1 gap-2">
          {HOW_IT_WORKS.map((step, index) => (
            <li
              key={step.text}
              className="flex items-center gap-3.5 rounded-[18px] border border-[#C1C8C2]/60 bg-white p-3.5 shadow-sm"
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold ${step.badgeClass}`}
              >
                {index + 1}
              </span>
              <p className="text-sm leading-[20px] text-[#1C1C17]">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="flex min-w-0 flex-col gap-4 lg:col-span-6">
        <PhaserWoodlandStage />

        <article className="flex flex-col gap-4 rounded-[24px] bg-[#012D1D] p-5 text-white shadow-md sm:p-7">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <header className="flex flex-col gap-1">
              <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#F4A261]">
                First, the introductions
              </span>
              <h2 className="font-display text-2xl font-semibold tracking-tight text-white">
                Who is in the story?
              </h2>
              <p className="text-sm text-[#86AF99]">
                Pick a name your friends will recognize.
              </p>
            </header>

            <TextField
              label="Your name"
              labelClassName="text-white"
              name="username"
              autoComplete="nickname"
              placeholder="Enter your player name"
              maxLength={USERNAME_MAX_LENGTH}
              value={draftName}
              error={error}
              onChange={(event) => {
                setDraftName(event.target.value);
                setError(null);
              }}
            />

            <footer className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2">
              <Button type="submit" block className="py-3.5">
                <span className="material-symbols-outlined text-base" aria-hidden="true">
                  add_circle
                </span>
                <span>Create a lobby</span>
              </Button>

              <Button
                variant="secondary"
                block
                onClick={() => continueTo("/join")}
                className="py-3.5"
              >
                <span className="material-symbols-outlined text-base" aria-hidden="true">
                  login
                </span>
                <span>Join a lobby</span>
              </Button>
            </footer>
          </form>
        </article>
      </section>
    </div>
  );
}
