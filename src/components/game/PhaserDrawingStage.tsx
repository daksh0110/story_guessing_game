import { useEffect, useRef } from "react";
import Phaser from "phaser";
import type { Stroke, Tool } from "@/types/drawing";
import { waitForUiFonts } from "@/utils/uiFonts";

type Props = {
  readOnly?: boolean;
  onChange?: (strokes: Stroke[]) => void;
  onStrokeComplete?: (stroke: Stroke) => void;
  onUndo?: (stroke: Stroke) => void;
  onRedo?: (stroke: Stroke) => void;
  onClear?: () => void;
};

const COLORS = [0x012d1d, 0xc23e2d, 0x006c48, 0xf4a261, 0x2875c7];
const COLOR_HEX = ["#012d1d", "#c23e2d", "#006c48", "#f4a261", "#2875c7"];
const BRUSH_SIZES = [0.003, 0.007, 0.014] as const;
const BRUSH_LABELS = ["S", "M", "L"] as const;

export default function PhaserDrawingStage({
  readOnly = false,
  onChange,
  onStrokeComplete,
  onUndo,
  onRedo,
  onClear,
}: Props) {
  const mount = useRef<HTMLDivElement>(null);
  const callbacks = useRef({
    onChange,
    onStrokeComplete,
    onUndo,
    onRedo,
    onClear,
    readOnly,
  });
  callbacks.current = {
    onChange,
    onStrokeComplete,
    onUndo,
    onRedo,
    onClear,
    readOnly,
  };

  useEffect(() => {
    const parent = mount.current;
    if (!parent) return;

    class SketchScene extends Phaser.Scene {
      private board?: Phaser.GameObjects.Graphics;
      private toolbarGfx?: Phaser.GameObjects.Graphics;
      private uiItems: Phaser.GameObjects.GameObject[] = [];
      private strokes: Stroke[] = [];
      private redo: Stroke[] = [];
      private active: Stroke | null = null;
      private tool: Tool = "pen";
      private selectedColor = 0;
      private selectedSize = 1;

      constructor() {
        super({ key: "phaser-sketchpad" });
      }

      create() {
        this.cameras.main.setBackgroundColor("#012d1d");
        this.board = this.add.graphics();
        this.toolbarGfx = this.add.graphics();

        this.buildToolbar();
        this.redrawBoard();

        this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
          const area = this.getBoardArea();
          if (
            callbacks.current.readOnly ||
            pointer.y < area.y ||
            pointer.y > area.y + area.h ||
            pointer.x < area.x ||
            pointer.x > area.x + area.w
          ) {
            return;
          }

          this.active = {
            id: `stroke-${Date.now()}-${Math.random().toString(36).slice(2)}`,
            points: [this.toNormalizedPoint(pointer, area)],
            color: COLOR_HEX[this.selectedColor],
            size: BRUSH_SIZES[this.selectedSize],
            tool: this.tool,
          };
          this.redo.length = 0;
          this.redrawBoard();
        });

        this.input.on("pointermove", (pointer: Phaser.Input.Pointer) => {
          if (!this.active || !pointer.isDown) return;
          const area = this.getBoardArea();
          const pt = this.toNormalizedPoint(pointer, area);
          const last = this.active.points[this.active.points.length - 1];
          if (
            last &&
            Math.hypot(pt[0] - last[0], pt[1] - last[1]) < 0.0025
          ) {
            return;
          }
          this.active.points.push(pt);
          this.redrawBoard();
        });

        const finishStroke = () => {
          if (!this.active) return;
          const finished = this.active;
          this.strokes.push(finished);
          this.active = null;
          callbacks.current.onChange?.([...this.strokes]);
          callbacks.current.onStrokeComplete?.(finished);
          this.redrawBoard();
        };

        this.input.on("pointerup", finishStroke);
        this.input.on("pointerupoutside", finishStroke);

        this.scale.on("resize", () => {
          this.buildToolbar();
          this.redrawBoard();
        });
      }

      private getToolbarHeight() {
        return this.scale.width < 560 ? 94 : 56;
      }

      private getBoardArea() {
        const w = Math.max(240, this.scale.width);
        const h = Math.max(260, this.scale.height);
        const top = this.getToolbarHeight() + 14;
        return {
          x: 10,
          y: top,
          w: w - 20,
          h: Math.max(160, h - top - 10),
        };
      }

      private toNormalizedPoint(
        pointer: Phaser.Input.Pointer,
        area: { x: number; y: number; w: number; h: number },
      ): [number, number, number] {
        return [
          Math.max(0, Math.min(1, (pointer.x - area.x) / area.w)),
          Math.max(0, Math.min(1, (pointer.y - area.y) / area.h)),
          0.5,
        ];
      }

      private addPillButton(
        cx: number,
        cy: number,
        bw: number,
        bh: number,
        label: string,
        active: boolean,
        bgColor: number,
        textColor: string,
        onTap: () => void,
      ) {
        if (!this.toolbarGfx) return;
        this.toolbarGfx
          .fillStyle(active ? 0xf4a261 : bgColor, 1)
          .fillRoundedRect(cx - bw / 2, cy - bh / 2, bw, bh, 12);

        const txt = this.add
          .text(cx, cy, label, {
            fontFamily: "Plus Jakarta Sans, sans-serif",
            fontSize: "11px",
            fontStyle: "bold",
            color: active ? "#012D1D" : textColor,
          })
          .setOrigin(0.5);

        const zone = this.add
          .zone(cx, cy, bw, bh)
          .setInteractive({ useHandCursor: true })
          .on("pointerdown", () => {
            if (!callbacks.current.readOnly) onTap();
          });

        this.uiItems.push(txt, zone);
      }

      private buildToolbar() {
        if (!this.toolbarGfx) return;
        this.uiItems.forEach((obj) => obj.destroy());
        this.uiItems = [];
        this.toolbarGfx.clear();

        const w = Math.max(260, this.scale.width);
        const mobile = w < 560;
        const tbH = this.getToolbarHeight();

        this.toolbarGfx
          .fillStyle(0x012d1d, 1)
          .fillRoundedRect(0, 0, w, this.scale.height, 20);
        this.toolbarGfx
          .fillStyle(0x1b4332, 1)
          .fillRoundedRect(10, 8, w - 20, tbH, 16);

        const runUndo = () => {
          const item = this.strokes.pop();
          if (item) {
            this.redo.push(item);
            callbacks.current.onChange?.([...this.strokes]);
            callbacks.current.onUndo?.(item);
            this.redrawBoard();
          }
        };

        const runRedo = () => {
          const item = this.redo.pop();
          if (item) {
            this.strokes.push(item);
            callbacks.current.onChange?.([...this.strokes]);
            callbacks.current.onRedo?.(item);
            this.redrawBoard();
          }
        };

        const runClear = () => {
          this.strokes.length = 0;
          this.redo.length = 0;
          callbacks.current.onChange?.([]);
          callbacks.current.onClear?.();
          this.redrawBoard();
        };

        if (mobile) {
          // Row 1: Pen, Erase, Size, Undo, Redo, Clear
          const row1Y = 30;
          const btnCount = 6;
          const innerW = w - 32;
          const step = innerW / btnCount;
          const bw = Math.max(38, step - 6);

          this.addPillButton(
            16 + step * 0.5,
            row1Y,
            bw,
            32,
            "Pen",
            this.tool === "pen",
            0x006c48,
            "#FFFFFF",
            () => {
              this.tool = "pen";
              this.buildToolbar();
            },
          );
          this.addPillButton(
            16 + step * 1.5,
            row1Y,
            bw,
            32,
            "Erase",
            this.tool === "eraser",
            0x006c48,
            "#FFFFFF",
            () => {
              this.tool = "eraser";
              this.buildToolbar();
            },
          );
          this.addPillButton(
            16 + step * 2.5,
            row1Y,
            bw,
            32,
            BRUSH_LABELS[this.selectedSize],
            false,
            0x012d1d,
            "#D8F3DC",
            () => {
              this.selectedSize = (this.selectedSize + 1) % BRUSH_SIZES.length;
              this.buildToolbar();
            },
          );
          this.addPillButton(
            16 + step * 3.5,
            row1Y,
            bw,
            32,
            "Undo",
            false,
            0x012d1d,
            "#FFFFFF",
            runUndo,
          );
          this.addPillButton(
            16 + step * 4.5,
            row1Y,
            bw,
            32,
            "Redo",
            false,
            0x012d1d,
            "#FFFFFF",
            runRedo,
          );
          this.addPillButton(
            16 + step * 5.5,
            row1Y,
            bw,
            32,
            "Clear",
            false,
            0xc23e2d,
            "#FFFFFF",
            runClear,
          );

          // Row 2: 5 Color Swatches
          const row2Y = 74;
          const swatchGap = Math.min(48, (w - 40) / COLORS.length);
          const startX = w / 2 - ((COLORS.length - 1) * swatchGap) / 2;
          COLORS.forEach((tint, i) => {
            const sx = startX + i * swatchGap;
            if (this.selectedColor === i && this.tool === "pen") {
              this.toolbarGfx?.fillStyle(0xffffff, 1).fillCircle(sx, row2Y, 15);
            }
            this.toolbarGfx
              ?.fillStyle(tint, 1)
              .fillCircle(sx, row2Y, this.selectedColor === i ? 12 : 10);

            const zone = this.add
              .zone(sx, row2Y, 36, 36)
              .setInteractive({ useHandCursor: true })
              .on("pointerdown", () => {
                if (callbacks.current.readOnly) return;
                this.selectedColor = i;
                this.tool = "pen";
                this.buildToolbar();
              });
            this.uiItems.push(zone);
          });
        } else {
          // Desktop single row
          const cy = 36;
          this.addPillButton(
            44,
            cy,
            54,
            34,
            "Pen",
            this.tool === "pen",
            0x006c48,
            "#FFFFFF",
            () => {
              this.tool = "pen";
              this.buildToolbar();
            },
          );
          this.addPillButton(
            106,
            cy,
            58,
            34,
            "Erase",
            this.tool === "eraser",
            0x006c48,
            "#FFFFFF",
            () => {
              this.tool = "eraser";
              this.buildToolbar();
            },
          );
          this.addPillButton(
            160,
            cy,
            38,
            34,
            BRUSH_LABELS[this.selectedSize],
            false,
            0x012d1d,
            "#D8F3DC",
            () => {
              this.selectedSize = (this.selectedSize + 1) % BRUSH_SIZES.length;
              this.buildToolbar();
            },
          );

          COLORS.forEach((tint, i) => {
            const sx = 204 + i * 32;
            if (this.selectedColor === i && this.tool === "pen") {
              this.toolbarGfx?.fillStyle(0xffffff, 1).fillCircle(sx, cy, 13);
            }
            this.toolbarGfx
              ?.fillStyle(tint, 1)
              .fillCircle(sx, cy, this.selectedColor === i ? 10.5 : 8.5);

            const zone = this.add
              .zone(sx, cy, 30, 34)
              .setInteractive({ useHandCursor: true })
              .on("pointerdown", () => {
                if (callbacks.current.readOnly) return;
                this.selectedColor = i;
                this.tool = "pen";
                this.buildToolbar();
              });
            this.uiItems.push(zone);
          });

          this.addPillButton(
            w - 154,
            cy,
            50,
            34,
            "Undo",
            false,
            0x012d1d,
            "#FFFFFF",
            runUndo,
          );
          this.addPillButton(
            w - 98,
            cy,
            50,
            34,
            "Redo",
            false,
            0x012d1d,
            "#FFFFFF",
            runRedo,
          );
          this.addPillButton(
            w - 40,
            cy,
            52,
            34,
            "Clear",
            false,
            0xc23e2d,
            "#FFFFFF",
            runClear,
          );
        }
      }

      private redrawBoard() {
        if (!this.board) return;
        this.board.clear();

        const area = this.getBoardArea();
        this.board
          .fillStyle(0xfffefa, 1)
          .fillRoundedRect(area.x, area.y, area.w, area.h, 16);

        const paintStroke = (stroke: Stroke) => {
          if (!stroke.points.length) return;
          const tint =
            stroke.tool === "eraser"
              ? 0xfffefa
              : Number.parseInt(stroke.color.slice(1), 16);
          const lineWidth = Math.max(1.25, stroke.size * Math.min(area.w, area.h));

          this.board?.lineStyle(lineWidth, tint, 1);

          if (stroke.points.length === 1) {
            const [x, y] = stroke.points[0];
            this.board
              ?.fillStyle(tint, 1)
              .fillCircle(area.x + x * area.w, area.y + y * area.h, lineWidth / 2);
            return;
          }

          this.board?.beginPath();
          stroke.points.forEach(([x, y], i) => {
            const px = area.x + x * area.w;
            const py = area.y + y * area.w;
            if (i === 0) this.board?.moveTo(px, py);
            else this.board?.lineTo(px, py);
          });
          this.board?.strokePath();
        };

        this.strokes.forEach(paintStroke);
        if (this.active) paintStroke(this.active);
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
          width: parent.clientWidth || 640,
          height: parent.clientHeight || 440,
        },
        scene: [SketchScene],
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
      ref={mount}
      style={{ touchAction: "none" }}
      className="h-[380px] w-full select-none overflow-hidden rounded-[20px] bg-[#012D1D] shadow-sm sm:h-[460px] [&>canvas]:block [&>canvas]:h-full [&>canvas]:w-full [&>canvas]:touch-none"
      aria-label="Phaser interactive drawing board"
    />
  );
}
