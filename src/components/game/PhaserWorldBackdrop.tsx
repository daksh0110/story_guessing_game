import { useEffect, useRef } from "react";
import Phaser from "phaser";

type Firefly = { dot: Phaser.GameObjects.Arc; glow: Phaser.GameObjects.Arc; baseY: number };

export default function PhaserWorldBackdrop() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const parent = host.current;
    if (!parent) return;
    class WoodlandWorld extends Phaser.Scene {
      private art?: Phaser.GameObjects.Graphics;
      private fireflies: Firefly[] = [];
      constructor() { super({ key: "storyframes-woodland-world" }); }
      create() {
        this.cameras.main.setBackgroundColor("#08291f");
        this.art = this.add.graphics();
        this.paint();
        this.scale.on("resize", () => this.paint());
        for (let i = 0; i < 24; i++) {
          const x = ((i * 131 + 43) % Math.max(260, this.scale.width));
          const y = ((i * 79 + 31) % Math.max(260, this.scale.height));
          const glow = this.add.circle(x, y, 5 + (i % 3), 0xf4a261, 0.10);
          const dot = this.add.circle(x, y, 1.5 + (i % 2), i % 3 === 0 ? 0xf4a261 : 0xa8dfbf, 0.9);
          this.fireflies.push({ dot, glow, baseY: y });
          this.tweens.add({ targets: [dot, glow], y: y - 12 - (i % 4) * 5, alpha: { from: 0.35, to: 1 }, duration: 1800 + i * 73, yoyo: true, repeat: -1, delay: i * 90, ease: "Sine.easeInOut" });
        }
      }
      private paint() {
        if (!this.art) return;
        const g = this.art, w = this.scale.width, h = this.scale.height;
        g.clear();
        g.fillStyle(0x08291f, 1).fillRect(0, 0, w, h);
        g.fillStyle(0x174734, 0.34).fillCircle(w * 0.18, h * 0.08, Math.max(w, h) * 0.42);
        g.fillStyle(0x245b3d, 0.22).fillCircle(w * 0.88, h * 0.35, Math.max(w, h) * 0.38);
        g.fillStyle(0x0d3829, 0.9);
        g.fillEllipse(w * 0.18, h * 1.02, w * 0.82, h * 0.42);
        g.fillEllipse(w * 0.84, h * 1.06, w * 0.9, h * 0.48);
        // Canopy silhouettes frame the play area without obscuring controls.
        const canopy = Math.max(34, Math.min(90, w * 0.075));
        for (let i = 0; i < 7; i++) {
          const x = i * (w / 6);
          g.fillStyle(i % 2 ? 0x123f2e : 0x174734, 0.52);
          g.fillCircle(x, -canopy * 0.28, canopy * (0.72 + (i % 3) * 0.18));
        }
        for (let i = 0; i < 6; i++) {
          const x = i * (w / 5);
          g.fillStyle(0x061f18, 0.48).fillRoundedRect(x - 5, h * 0.78, 10, h * 0.28, 5);
          g.fillStyle(0x174734, 0.58).fillCircle(x, h * 0.76, canopy * 0.8);
        }
      }
    }
    let game: Phaser.Game | undefined;
    let disposed = false;
    game = new Phaser.Game({
      type: Phaser.AUTO, parent, backgroundColor: "#08291f",
      scale: { mode: Phaser.Scale.RESIZE, autoCenter: Phaser.Scale.CENTER_BOTH, width: parent.clientWidth || 900, height: parent.clientHeight || 700 },
      scene: [WoodlandWorld], render: { antialias: true, roundPixels: true }, banner: false,
    });
    return () => { disposed = true; if (game) game.destroy(true); };
  }, []);

  return <div ref={host} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden [&>canvas]:block [&>canvas]:h-full [&>canvas]:w-full" />;
}
