import { useEffect, useRef } from "react";
import type { Stroke, Tool } from "@/types/drawing";

type Graphics = {
  clear(): Graphics; fillStyle(color: number, alpha?: number): Graphics;
  fillRoundedRect(x: number, y: number, width: number, height: number, radius: number): Graphics;
  lineStyle(width: number, color: number, alpha?: number): Graphics;
  beginPath(): Graphics; moveTo(x: number, y: number): Graphics; lineTo(x: number, y: number): Graphics;
  strokePath(): Graphics; fillCircle(x: number, y: number, radius: number): Graphics;
};
type Text = { setOrigin(x: number, y?: number): Text; setInteractive(config?: object): Text; on(event: string, callback: () => void): Text; setColor(color: string): Text };
type Pointer = { x: number; y: number; isDown: boolean };
type Scene = {
  add: { graphics(): Graphics; text(x: number, y: number, text: string, style: object): Text };
  input: { on(event: string, callback: (pointer: Pointer) => void): void };
  scale: { width: number; height: number; on(event: string, callback: () => void): void };
};
type Game = { destroy(removeCanvas: boolean): void };
type PhaserApi = { AUTO: number; Scale: { RESIZE: string; CENTER_BOTH: string }; Scene: new (config: { key: string }) => Scene; Game: new (config: object) => Game };
declare global { interface Window { Phaser?: PhaserApi } }

type Props = { readOnly?: boolean; onChange?: (strokes: Stroke[]) => void; onStrokeComplete?: (stroke: Stroke) => void; onUndo?: (stroke: Stroke) => void; onRedo?: (stroke: Stroke) => void; onClear?: () => void };
const COLORS = [0x183b2c, 0xe66b4e, 0x2875c7, 0xf0b83f];
const COLOR_HEX = ["#183b2c", "#e66b4e", "#2875c7", "#f0b83f"];

export default function PhaserDrawingStage({ readOnly = false, onChange, onStrokeComplete, onUndo, onRedo, onClear }: Props) {
  const mount = useRef<HTMLDivElement>(null);
  const callbacks = useRef({ onChange, onStrokeComplete, onUndo, onRedo, onClear, readOnly });
  callbacks.current = { onChange, onStrokeComplete, onUndo, onRedo, onClear, readOnly };

  useEffect(() => {
    const Phaser = window.Phaser;
    const parent = mount.current;
    if (!Phaser || !parent) return;
    class SketchScene extends Phaser.Scene {
      constructor() { super({ key: "phaser-sketchpad" }); }
      create() {
        const scene = this as unknown as Scene;
        const board = scene.add.graphics();
        const toolbar = scene.add.graphics();
        const strokes: Stroke[] = [];
        const redo: Stroke[] = [];
        let active: Stroke | null = null;
        let tool: Tool = "pen";
        let color = COLOR_HEX[0];
        let selectedColor = 0;
        const getArea = () => ({ x: 14, y: 76, w: scene.scale.width - 28, h: scene.scale.height - 90 });
        const redraw = () => {
          board.clear();
          const a = getArea();
          board.fillStyle(0xffffff, 1).fillRoundedRect(a.x, a.y, a.w, a.h, 18);
          const paint = (stroke: Stroke) => {
            if (!stroke.points.length) return;
            const tint = stroke.tool === "eraser" ? 0xffffff : Number.parseInt(stroke.color.slice(1), 16);
            const lineWidth = Math.max(1.5, stroke.size * a.w);
            board.lineStyle(lineWidth, tint, 1);
            if (stroke.points.length === 1) {
              const [x, y] = stroke.points[0];
              board.fillStyle(tint, 1).fillCircle(a.x + x * a.w, a.y + y * a.w, lineWidth / 2);
              return;
            }
            board.beginPath();
            stroke.points.forEach(([x, y], i) => {
              const px = a.x + x * a.w, py = a.y + y * a.w;
              if (i === 0) board.moveTo(px, py); else board.lineTo(px, py);
            });
            board.strokePath();
          };
          strokes.forEach(paint);
          if (active) paint(active);
        };
        const drawToolbar = () => {
          toolbar.clear();
          toolbar.fillStyle(0x123d2d, 1).fillRoundedRect(12, 8, scene.scale.width - 24, 58, 16);
          COLORS.forEach((tint, i) => {
            toolbar.fillStyle(tint, 1).fillCircle(216 + i * 31, 37, selectedColor === i ? 12 : 9);
          });
        };
        const label = (text: string, x: number, action: () => void, colorText = "#fff8e9") =>
          scene.add.text(x, 37, text, { fontFamily: "Plus Jakarta Sans, sans-serif", fontSize: "12px", fontStyle: "bold", color: colorText }).setOrigin(0.5).setInteractive({ useHandCursor: true }).on("pointerdown", action);
        label("✎ PEN", 62, () => { tool = "pen"; });
        label("⌫ ERASE", 143, () => { tool = "eraser"; });
        COLORS.forEach((_, i) => scene.add.text(216 + i * 31, 37, " ", { fontSize: "16px" }).setOrigin(0.5).setInteractive({ useHandCursor: true }).on("pointerdown", () => { selectedColor = i; color = COLOR_HEX[i]; tool = "pen"; drawToolbar(); }));
        label("UNDO", scene.scale.width - 164, () => { const item = strokes.pop(); if (item) { redo.push(item); callbacks.current.onChange?.([...strokes]); callbacks.current.onUndo?.(item); redraw(); } });
        label("REDO", scene.scale.width - 98, () => { const item = redo.pop(); if (item) { strokes.push(item); callbacks.current.onChange?.([...strokes]); callbacks.current.onRedo?.(item); redraw(); } });
        label("CLEAR", scene.scale.width - 38, () => { strokes.length = 0; redo.length = 0; callbacks.current.onChange?.([]); callbacks.current.onClear?.(); redraw(); });
        const toPoint = (pointer: Pointer): [number, number, number] => {
          const a = getArea();
          return [Math.max(0, Math.min(1, (pointer.x - a.x) / a.w)), Math.max(0, Math.min(1, (pointer.y - a.y) / a.w)), 0.5];
        };
        scene.input.on("pointerdown", pointer => {
          const a = getArea();
          if (callbacks.current.readOnly || pointer.y < a.y || pointer.y > a.y + a.h || pointer.x < a.x || pointer.x > a.x + a.w) return;
          active = { id: `stroke-${Date.now()}-${Math.random().toString(36).slice(2)}`, points: [toPoint(pointer)], color, size: 0.005, tool };
          redo.length = 0; redraw();
        });
        scene.input.on("pointermove", pointer => { if (active && pointer.isDown) { active.points.push(toPoint(pointer)); redraw(); } });
        scene.input.on("pointerup", () => {
          if (!active) return;
          const finished = active; strokes.push(finished); active = null;
          callbacks.current.onStrokeComplete?.(finished); callbacks.current.onChange?.([...strokes]); redraw();
        });
        scene.scale.on("resize", () => { drawToolbar(); redraw(); });
        drawToolbar(); redraw();
      }
    }
    const game = new Phaser.Game({ type: Phaser.AUTO, parent, backgroundColor: "#f7f3eb", scale: { mode: Phaser.Scale.RESIZE, autoCenter: Phaser.Scale.CENTER_BOTH, width: 920, height: 600 }, scene: [SketchScene], render: { antialias: true, roundPixels: true }, banner: false });
    return () => game.destroy(true);
  }, []);
  return <div ref={mount} className="h-[min(68vh,620px)] min-h-[360px] w-full overflow-hidden rounded-2xl bg-[#f7f3eb] [&>canvas]:block [&>canvas]:h-full [&>canvas]:w-full" role="img" aria-label="Interactive Phaser drawing board with pen, eraser, colors, undo, redo and clear." />;
}
