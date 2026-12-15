import { useEffect, useRef } from "react";
import type { Stroke, Tool } from "@/types/drawing";

type Graphics = {
  clear(): Graphics;
  fillStyle(color: number, alpha?: number): Graphics;
  fillRoundedRect(x: number, y: number, width: number, height: number, radius: number): Graphics;
  lineStyle(width: number, color: number, alpha?: number): Graphics;
  beginPath(): Graphics;
  moveTo(x: number, y: number): Graphics;
  lineTo(x: number, y: number): Graphics;
  strokePath(): Graphics;
  fillCircle(x: number, y: number, radius: number): Graphics;
};
type Text = {
  setOrigin(x: number, y?: number): Text;
  setInteractive(config?: object): Text;
  on(event: string, callback: () => void): Text;
  setColor(color: string): Text;
};
type Pointer = { x: number; y: number; isDown: boolean; leftButtonDown(): boolean };
type Scene = {
  add: { graphics(): Graphics; text(x: number, y: number, text: string, style: object): Text };
  input: { on(event: string, callback: (pointer: Pointer) => void): void; keyboard?: { on(event: string, callback: (event: KeyboardEvent) => void): void } };
  scale: { width: number; height: number; on(event: string, callback: () => void): void };
  cameras: { main: { setBackgroundColor(color: string): void } };
};
type Game = { destroy(removeCanvas: boolean): void };
type PhaserApi = { AUTO: number; Scale: { RESIZE: string; CENTER_BOTH: string }; Scene: new (config: { key: string }) => Scene; Game: new (config: object) => Game };
declare global { interface Window { Phaser?: PhaserApi } }

type Props = {
  readOnly?: boolean;
  onChange?: (strokes: Stroke[]) => void;
  onStrokeComplete?: (stroke: Stroke) => void;
  onUndo?: (stroke: Stroke) => void;
  onRedo?: (stroke: Stroke) => void;
  onClear?: () => void;
};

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
        const graphics = scene.add.graphics();
        const strokes: Stroke[] = [];
        const redo: Stroke[] = [];
        let active: Stroke | null = null;
        let tool: Tool = "pen";
        let color = "#183b2c";
        let brush = 5;
        let selectedColor = 0;
        const toolbarHeight = 72;
        const getCanvas = () => ({ x: 14, y: toolbarHeight + 10, w: scene.scale.width - 28, h: scene.scale.height - toolbarHeight - 24 });
        const paintStroke = (stroke: Stroke) => {
          const area = getCanvas();
          if (!stroke.points.length) return;
          const tint = stroke.tool === "eraser" ? 0xffffff : Number.parseInt(stroke.color.replace("#", ""), 16);
          const width = Math.max(1.5, stroke.size * area.w);
          graphics.lineStyle(width, tint, 1);
          if (stroke.points.length === 1) {
            const [x, y] = stroke.points[0];
            graphics.fillStyle(tint, 1).fillCircle(area.x + x * area.w, area.y + y * area.w, width / 2);
            return;
          }
          graphics.beginPath();
          stroke.points.forEach(([x, y], index) => {
            const px = area.x + x * area.w;
            const py = area.y + y * area.w;
            if (index === 0) graphics.moveTo(px, py); else graphics.lineTo(px, py);
          });
          graphics.strokePath();
        };
        const draw = () => {
          graphics.clear();
          const area = getCanvas();
          graphics.fillStyle(0xffffff, 1).fillRoundedRect(area.x, area.y, area.w, area.h, 18);
          strokes.forEach(paintStroke);
          if (active) paintStroke(active);
          graphics.fillStyle(0x123d2d, 1).fillRoundedRect(12, 8, scene.scale.width - 24, 54, 16);
          const label = (text: string, x: number, callback: () => void, activeItem = false) => {
            scene.add.text(x, 35, text, { fontFamily: "Plus Jakarta Sans, sans-serif", fontSize: "12px", fontStyle: "bold", color: activeItem ? "#f5c45e" : "#fff8e9" }).setOrigin(0.5).setInteractive({ useHandCursor: true }).on("pointerdown", callback);
          };
          label("✎ PEN", 60, () => { tool = "pen"; draw(); }, tool === "pen");
          label("⌫ ERASE", 135, () => { tool = "eraser"; draw(); }, tool === "eraser");
          COLORS.forEach((tint, index) => {
            graphics.fillStyle(tint, 1).fillCircle(210 + index * 30, 35, selectedColor === index ? 12 : 9);
            scene.add.text(210 + index * 30, 35, " ", { fontSize: "1px" }).setOrigin(0.5).setInteractive({ hitArea: undefined }).on("pointerdown", () => { selectedColor = index; color = COLOR_HEX[index]; tool = "pen"; draw(); });
          });
          label("UNDO", scene.scale.width - 160, () => { const stroke = strokes.pop(); if (stroke) { redo.push(stroke); callbacks.current.onChange?.([...strokes]); callbacks.current.onUndo?.(stroke); draw(); } });
          label("REDO", scene.scale.width - 95, () => { const stroke = redo.pop(); if (stroke) { strokes.push(stroke); callbacks.current.onChange?.([...strokes]); callbacks.current.onRedo?.(stroke); draw(); } });
          label("CLEAR", scene.scale.width - 38, () => { strokes.length = 0; redo.length = 0; callbacks.current.onChange?.([]); callbacks.current.onClear?.(); draw(); });
        };
        const point = (pointer: Pointer) => {
          const area = getCanvas();
          return [Math.max(0, Math.min(1, (pointer.x - area.x) / area.w)), Math.max(0, Math.min(1, (pointer.y - area.y) / area.w)), 0.5] as [number, number, number];
        };
        scene.input.on("pointerdown", (pointer) => {
          if (callbacks.current.readOnly) return;
          const area = getCanvas();
          if (pointer.y < area.y || pointer.y > area.y + area.h || pointer.x < area.x || pointer.x > area.x + area.w) return;
          active = { id: `stroke-${Date.now()}-${Math.random().toString(36).slice(2)}`, points: [point(pointer)], color: tool === "eraser" ? "#ffffff" : color, size: brush / 1000, tool };
          redo.length = 0;
          draw();
        });
        scene.input.on("pointermove", (pointer) => {
          if (!active || !pointer.isDown) return;
          active.points.push(point(pointer));
          draw();
        });
        scene.input.on("pointerup", () => {
          if (!active) return;
          const finished = active;
          strokes.push(finished);
          active = null;
          callbacks.current.onStrokeComplete?.(finished);
          callbacks.current.onChange?.([...strokes]);
          draw();
        });
        scene.scale.on("resize", draw);
        draw();
      }
    }
    const game = new Phaser.Game({ type: Phaser.AUTO, parent, backgroundColor: "#f7f3eb", scale: { mode: Phaser.Scale.RESIZE, autoCenter: Phaser.Scale.CENTER_BOTH, width: 920, height: 600 }, scene: [SketchScene], render: { antialias: true, roundPixels: true }, banner: false });
    return () => game.destroy(true);
  }, []);

  return <div ref={mount} className="h-[min(68vh,620px)] min-h-[360px] w-full overflow-hidden rounded-2xl bg-[#f7f3eb] [&>canvas]:block [&>canvas]:h-full [&>canvas]:w-full" role="img" aria-label="Interactive Phaser drawing board. Use the pen, eraser, colors, undo, redo and clear controls." />;
}
