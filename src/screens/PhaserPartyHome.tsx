import { useEffect, useRef } from "react";
import { useSession } from "@/hooks/useSession";
import { navigateTo } from "@/hooks/useHashRoute";

type PhaserText = {
  setOrigin(x: number, y?: number): PhaserText;
  setInteractive(config?: object): PhaserText;
  on(event: string, callback: () => void): PhaserText;
  setText(value: string): PhaserText;
  setStyle(style: object): PhaserText;
  setColor(value: string): PhaserText;
  setDepth(value: number): PhaserText;
};
type PhaserGraphics = {
  fillStyle(color: number, alpha?: number): PhaserGraphics;
  fillRoundedRect(x: number, y: number, width: number, height: number, radius: number): PhaserGraphics;
  lineStyle(width: number, color: number, alpha?: number): PhaserGraphics;
  strokeRoundedRect(x: number, y: number, width: number, height: number, radius: number): PhaserGraphics;
  fillCircle(x: number, y: number, radius: number): PhaserGraphics;
};
type PhaserScene = {
  add: { graphics(): PhaserGraphics; text(x: number, y: number, value: string, style: object): PhaserText };
  input: { keyboard?: { on(event: string, callback: (event: KeyboardEvent) => void): void } };
  scale: { width: number; height: number };
  cameras: { main: { setBackgroundColor(color: string): void } };
};
type PhaserGame = { destroy(removeCanvas: boolean): void };
type PhaserApi = {
  AUTO: number;
  Scale: { RESIZE: string; CENTER_BOTH: string };
  Scene: new (config: { key: string }) => PhaserScene;
  Game: new (config: object) => PhaserGame;
};
declare global { interface Window { Phaser?: PhaserApi } }

const PALETTE = { forest: 0x123d2d, deep: 0x092a20, cream: 0xfff8e9, coral: 0xe66b4e, mint: 0xa8dfbf, gold: 0xf5c45e, ink: 0x183b2c };

export default function PhaserPartyHome() {
  const mountRef = useRef<HTMLDivElement>(null);
  const { username, setUsername } = useSession();

  useEffect(() => {
    const Phaser = window.Phaser;
    const parent = mountRef.current;
    if (!Phaser || !parent) return;

    class PartyMenuScene extends Phaser.Scene {
      constructor() { super({ key: "party-menu" }); }
      create() {
        const scene = this as unknown as PhaserScene;
        const graphics = scene.add.graphics();
        const width = scene.scale.width;
        const height = scene.scale.height;
        scene.cameras.main.setBackgroundColor("#092a20");

        // Party-stage backdrop with confetti and a warm spotlight.
        graphics.fillStyle(PALETTE.forest, 1).fillRoundedRect(14, 14, width - 28, height - 28, 30);
        graphics.fillStyle(PALETTE.gold, 0.12).fillCircle(width * 0.5, height * 0.24, Math.min(width, height) * 0.34);
        for (let i = 0; i < 38; i++) {
          const x = 30 + ((i * 79) % Math.max(1, width - 60));
          const y = 30 + ((i * 47) % Math.max(1, height - 60));
          graphics.fillStyle([PALETTE.gold, PALETTE.coral, PALETTE.mint][i % 3], 0.65).fillCircle(x, y, i % 4 === 0 ? 3 : 1.5);
        }

        const center = width / 2;
        const titleY = Math.max(80, height * 0.17);
        scene.add.text(center, titleY, "✦ STORYFRAMES ✦", {
          fontFamily: "Fredoka, sans-serif", fontSize: width < 520 ? "32px" : "48px",
          fontStyle: "bold", color: "#fff8e9", align: "center", letterSpacing: 2,
        }).setOrigin(0.5);
        scene.add.text(center, titleY + 48, "ONE STORY. A THOUSAND WAYS TO DRAW IT.", {
          fontFamily: "Plus Jakarta Sans, sans-serif", fontSize: width < 520 ? "10px" : "13px",
          fontStyle: "bold", color: "#a8dfbf", align: "center", letterSpacing: 2,
        }).setOrigin(0.5);

        const mascotY = titleY + (width < 520 ? 125 : 155);
        graphics.fillStyle(PALETTE.gold, 1).fillCircle(center - 76, mascotY, 43);
        graphics.fillStyle(PALETTE.coral, 1).fillCircle(center + 4, mascotY + 13, 38);
        graphics.fillStyle(PALETTE.mint, 1).fillCircle(center + 82, mascotY - 4, 42);
        scene.add.text(center - 76, mascotY - 4, "🦊", { fontSize: "43px" }).setOrigin(0.5);
        scene.add.text(center + 4, mascotY + 5, "🐸", { fontSize: "39px" }).setOrigin(0.5);
        scene.add.text(center + 82, mascotY - 7, "🐱", { fontSize: "42px" }).setOrigin(0.5);

        scene.add.text(center, mascotY + 58, "YOUR PARTY NAME", { fontFamily: "Plus Jakarta Sans, sans-serif", fontSize: "10px", fontStyle: "bold", color: "#c7d8cc", letterSpacing: 2 }).setOrigin(0.5);\n        graphics.fillStyle(PALETTE.deep, 0.75).fillRoundedRect(center - Math.min(155, width / 2 - 28), mascotY + 70, Math.min(310, width - 56), 40, 12);\n        let currentName = username;\n        const nameField = scene.add.text(center, mascotY + 90, currentName || "Type your name, then press Enter", { fontFamily: "Plus Jakarta Sans, sans-serif", fontSize: "13px", color: currentName ? "#fff8e9" : "#a8dfbf", align: "center" }).setOrigin(0.5);\n        scene.input.keyboard?.on("keydown", (event: KeyboardEvent) => {\n          if (event.key === "Enter") { setUsername(currentName.trim()); return; }\n          if (event.key === "Backspace") currentName = currentName.slice(0, -1);\n          else if (event.key.length === 1 && currentName.length < 18) currentName += event.key;\n          nameField.setText(currentName || "Type your name, then press Enter").setColor(currentName ? "#fff8e9" : "#a8dfbf");\n        });\n\n        const buttonY = Math.min(height - 105, mascotY + 125);
        const buttonWidth = Math.min(310, width - 70);
        const makeButton = (label: string, y: number, color: number, action: () => void) => {
          const x = center - buttonWidth / 2;
          graphics.fillStyle(PALETTE.deep, 1).fillRoundedRect(x, y + 5, buttonWidth, 58, 17);
          graphics.fillStyle(color, 1).fillRoundedRect(x, y, buttonWidth, 58, 17);
          scene.add.text(center, y + 29, label, {
            fontFamily: "Fredoka, sans-serif", fontSize: "22px", fontStyle: "bold",
            color: "#123d2d", align: "center",
          }).setOrigin(0.5).setInteractive({ useHandCursor: true }).on("pointerdown", action);
        };
        makeButton("✦  CREATE A PARTY", buttonY, PALETTE.gold, () => navigateTo("/create"));
        makeButton("JOIN WITH A ROOM CODE", buttonY + 76, PALETTE.mint, () => navigateTo("/join"));

        scene.add.text(center, height - 49, "DRAW  •  GUESS  •  REVEAL  •  REPEAT", {
          fontFamily: "Plus Jakarta Sans, sans-serif", fontSize: "10px", fontStyle: "bold",
          color: "#c7d8cc", align: "center", letterSpacing: 2,
        }).setOrigin(0.5);
        const links = [
          { label: "STORY GALLERY", x: center - 125, path: "/gallery" },
          { label: "LEADERBOARD", x: center, path: "/leaderboard" },
          { label: "PROFILE", x: center + 125, path: "/profile" },
        ];
        links.forEach(link => scene.add.text(link.x, height - 20, link.label, {
          fontFamily: "Plus Jakarta Sans, sans-serif", fontSize: "9px", fontStyle: "bold",
          color: "#f5c45e", align: "center",
        }).setOrigin(0.5).setInteractive({ useHandCursor: true }).on("pointerdown", () => navigateTo(link.path)));
      }
    }

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent,
      backgroundColor: "#092a20",
      scale: { mode: Phaser.Scale.RESIZE, autoCenter: Phaser.Scale.CENTER_BOTH, width: 960, height: 640 },
      render: { antialias: true, pixelArt: false, roundPixels: true },
      scene: [PartyMenuScene],
      banner: false,
    });
    return () => game.destroy(true);
  }, [username, setUsername]);

  return <main className="min-h-[100svh] w-full overflow-hidden bg-[#092a20] p-2 sm:p-4">
    <div className="mx-auto flex min-h-[calc(100svh-1rem)] w-full max-w-[1280px] items-center justify-center">
      <div ref={mountRef} className="h-[min(860px,calc(100svh-2rem))] w-full overflow-hidden rounded-[30px] [&>canvas]:block [&>canvas]:h-full [&>canvas]:w-full" />
    </div>
    <div className="sr-only" aria-live="polite">StoryFrames party game. Create a party or join with a room code.</div>
  </main>;
}
