import { io, type Socket } from "socket.io-client";
import type { ChatScope } from "@/types/game";

const backendUrl =
  import.meta.env.VITE_BACKEND_URL ?? "http://localhost:8000";

export const socket: Socket = io(backendUrl, {
  autoConnect: false,
  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 1000,
});

export function getSocketId(): string | null {
  return socket.id ?? null;
}

export function joinSocketRoom(
  code: string,
  playerId?: number,
): Promise<{ success: boolean; message?: string }> {
  return new Promise((resolve) => {
    const doEmit = () => {
      socket.emit(
        "room.join",
        { code: code.trim().toUpperCase(), player_id: playerId },
        (response: unknown) => {
          resolve(
            (response as { success: boolean; message?: string }) ?? {
              success: true,
            },
          );
        },
      );
    };

    if (socket.connected) {
      doEmit();
    } else {
      socket.connect();
      socket.once("connect", () => {
        doEmit();
      });
    }
  });
}

export function leaveSocketRoom(
  code: string,
  playerId?: number,
): Promise<{ success: boolean; message?: string }> {
  return new Promise((resolve) => {
    if (!socket.connected) {
      resolve({ success: true });
      return;
    }
    socket.emit(
      "room.leave",
      { code: code.trim().toUpperCase(), player_id: playerId },
      (response: unknown) => {
        resolve(
          (response as { success: boolean; message?: string }) ?? {
            success: true,
          },
        );
      },
    );
  });
}

export function associatePlayerSocket(
  playerId: number,
  roomCode?: string,
): Promise<{ success: boolean; message?: string }> {
  return new Promise((resolve) => {
    if (!socket.connected) {
      resolve({ success: false, message: "Socket not connected" });
      return;
    }
    socket.emit(
      "player.associate",
      { player_id: playerId, room_code: roomCode },
      (response: unknown) => {
        resolve(
          (response as { success: boolean; message?: string }) ?? { success: true },
        );
      },
    );
  });
}

export function syncSocketRoom(
  code: string,
  playerId?: number,
): Promise<{ success: boolean; data?: unknown; message?: string }> {
  return new Promise((resolve) => {
    const doEmit = () => {
      socket.emit(
        "room.sync",
        { code: code.trim().toUpperCase(), player_id: playerId },
        (response: unknown) => {
          resolve(
            (response as { success: boolean; data?: unknown; message?: string }) ?? {
              success: true,
            },
          );
        },
      );
    };

    if (socket.connected) {
      doEmit();
    } else {
      socket.connect();
      socket.once("connect", () => {
        doEmit();
      });
    }
  });
}

export function setPlayerRoleSocket(
  code: string,
  playerId: number,
  role: string,
): void {
  if (socket.connected) {
    socket.emit("room.set_role", {
      code: code.trim().toUpperCase(),
      player_id: playerId,
      role,
    });
  }
}

export function setPlayerReadySocket(
  code: string,
  playerId: number,
  ready: boolean,
): void {
  if (socket.connected) {
    socket.emit("room.set_ready", {
      code: code.trim().toUpperCase(),
      player_id: playerId,
      ready,
    });
  }
}

export function updateRoomSettingsSocket(
  code: string,
  settings: { category?: string; difficulty?: string; max_players?: number },
): void {
  if (socket.connected) {
    socket.emit("room.update_settings", {
      code: code.trim().toUpperCase(),
      ...settings,
    });
  }
}

export function sendChatMessageSocket(
  code: string,
  payload: {
    id: string;
    player_id?: number;
    name: string;
    text: string;
    scope?: ChatScope;
  },
): void {
  if (socket.connected) {
    socket.emit("room.chat_message", {
      code: code.trim().toUpperCase(),
      ...payload,
    });
  }
}

export function submitFinalGuessSocket(
  code: string,
  guess: string,
): Promise<{ success: boolean; message?: string }> {
  if (!socket.connected) {
    return Promise.resolve({ success: false, message: "Socket not connected" });
  }
  return socket.emitWithAck("round.propose_guess", {
    code: code.trim().toUpperCase(),
    guess,
  });
}
