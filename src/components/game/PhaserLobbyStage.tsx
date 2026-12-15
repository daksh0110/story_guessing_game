import { useEffect, useRef } from "react";
import Phaser from "phaser";
import type { Player } from "@/types/game";
import { waitForUiFonts } from "@/utils/uiFonts";

type Props = {
  players: Player[];
  readyCount: number;
  capacity: number;
  roomCode: string;
};

export default function PhaserLobbyStage({
  players,
  readyCount,
  capacity,
  roomCode,
}: Props) {
  const host = useRef<HTMLDivElement>(null);
  const live = useRef({ players, readyCount, capacity, roomCode });
  const gameRef = useRef<Phaser.Game | null>(null);
  live.current = { players, readyCount, capacity, roomCode };

  useEffect(() => {
    const parent = host.current;
    if (!parent) return;

    const calcHeight = (w: number, count: number) => {
      const cols = w < 420 ? 1 : w < 720 ? 2 : Math.min(4, Math.max(2, count));
      const rows = Math.max(1, Math.ceil(Math.max(1, count) / cols));
      return 52 + rows * 68 + 14;
    };

    class LobbyScene extends Phaser.Scene {
      private g?: Phaser.GameObjects.Graphics;
      private items: Phaser.GameObjects.GameObject[] = [];

      constructor() {
        super({ key: "phaser-lobby-stage" });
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
        const { players: list, readyCount: ready, capacity: cap, roomCode: code } =
          live.current;

        const cols = w < 420 ? 1 : w < 720 ? 2 : Math.min(4, Math.max(2, list.length));
        const rows = Math.max(1, Math.ceil(Math.max(1, list.length) / cols));
        const h = 52 + rows * 68 + 14;

        if (Math.abs(this.scale.height - h) > 2) {
          this.scale.resize(w, h);
        }

        this.g.fillStyle(0x012d1d, 1).fillRoundedRect(0, 0, w, h, 20);

        this.items.push(
          this.add.text(16, 14, "LIVE PARTY ROSTER", {
            fontFamily: "Plus Jakarta Sans, sans-serif",
            fontSize: "10px",
            fontStyle: "bold",
            color: "#86AF99",
          }),
        );

        this.items.push(
          this.add
            .text(w - 16, 14, `${code} · ${ready}/${cap} READY`, {
              fontFamily: "Geist Mono, monospace",
              fontSize: "10px",
              fontStyle: "bold",
              color: "#F4A261",
            })
            .setOrigin(1, 0),
        );

        const gap = 10;
        const cellW = (w - 32 - gap * (cols - 1)) / cols;

        list.forEach((player, i) => {
          const col = i % cols;
          const row = Math.floor(i / cols);
          const x = 16 + col * (cellW + gap);
          const y = 44 + row * 68;

          this.g
            ?.fillStyle(player.ready ? 0xd8f3dc : 0xfff1d6, 1)
            .fillRoundedRect(x, y, cellW, 58, 14);
          this.g
            ?.fillStyle(player.team === "artists" ? 0xc23e2d : 0x006c48, 1)
            .fillCircle(x + 24, y + 29, 14);

          const initial = player.name.trim().charAt(0).toUpperCase() || "?";
          this.items.push(
            this.add
              .text(x + 24, y + 29, initial, {
                fontFamily: "Plus Jakarta Sans, sans-serif",
                fontSize: "12px",
                fontStyle: "bold",
                color: "#FFFFFF",
              })
              .setOrigin(0.5),
          );

          const maxChars = Math.max(8, Math.floor((cellW - 58) / 7));
          const displayName =
            player.name.length > maxChars
              ? `${player.name.slice(0, maxChars - 1)}…`
              : player.name;

          this.items.push(
            this.add.text(x + 46, y + 14, displayName, {
              fontFamily: "Fredoka, sans-serif",
              fontSize: "13px",
              fontStyle: "bold",
              color: "#012D1D",
            }),
          );

          this.items.push(
            this.add.text(
              x + 46,
              y + 33,
              `${player.team === "artists" ? "DRAWER" : "GUESSER"} · ${player.ready ? "READY" : "WAITING"}`,
              {
                fontFamily: "Plus Jakarta Sans, sans-serif",
                fontSize: "9px",
                fontStyle: "bold",
                color: player.ready ? "#006C48" : "#4F0E00",
              },
            ),
          );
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
          height: calcHeight(initialW, players.length),
        },
        scene: [LobbyScene],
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
    if (game?.scene.isActive("phaser-lobby-stage")) {
      game.scene.getScene("phaser-lobby-stage").events.emit("refresh");
    }
  }, [players, readyCount, capacity, roomCode]);

  return (
    <div
      ref={host}
      className="w-full overflow-hidden rounded-[20px] bg-[#012D1D] shadow-sm [&>canvas]:block [&>canvas]:w-full"
      aria-label="Phaser-rendered live party roster"
    />
  );
}
