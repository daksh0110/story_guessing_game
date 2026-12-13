import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { PlayerData, RoomData } from "@/types/api";
import type { ChatScope } from "@/types/game";

export interface ChatMessage {
  id: string;
  kind: "chat" | "system";
  playerId?: number;
  senderName?: string;
  text: string;
  scope?: ChatScope;
  sentAt: number;
}

interface GameState {
  currentRoom: RoomData | null;
  currentPlayer: PlayerData | null;
  players: PlayerData[];
  messages: ChatMessage[];
  socketId: string | null;
  socketConnected: boolean;
}

const initialState: GameState = {
  currentRoom: null,
  currentPlayer: null,
  players: [],
  messages: [],
  socketId: null,
  socketConnected: false,
};

export const gameSlice = createSlice({
  name: "game",
  initialState,
  reducers: {
    setSocketId: (state, action: PayloadAction<string | null>) => {
      state.socketId = action.payload;
    },
    setSocketConnected: (state, action: PayloadAction<boolean>) => {
      state.socketConnected = action.payload;
    },
    setRoom: (state, action: PayloadAction<RoomData | null>) => {
      state.currentRoom = action.payload;
      if (action.payload) {
        state.players = action.payload.players || [];
        if (action.payload.current_player) {
          state.currentPlayer = action.payload.current_player;
        }
      }
    },
    setCurrentPlayer: (state, action: PayloadAction<PlayerData | null>) => {
      state.currentPlayer = action.payload;
    },
    playerJoined: (state, action: PayloadAction<PlayerData>) => {
      const existingIndex = state.players.findIndex(
        (p) => p.id === action.payload.id,
      );
      if (existingIndex >= 0) {
        state.players[existingIndex] = action.payload;
      } else {
        state.players.push(action.payload);
      }
      if (state.currentRoom) {
        state.currentRoom.players = state.players;
      }
    },
    playerLeft: (state, action: PayloadAction<{ player_id: number }>) => {
      state.players = state.players.filter((p) => p.id !== action.payload.player_id);
      if (state.currentRoom) {
        state.currentRoom.players = state.players;
      }
    },
    setPlayers: (state, action: PayloadAction<PlayerData[]>) => {
      state.players = action.payload;
      if (state.currentRoom) {
        state.currentRoom.players = action.payload;
      }
    },
    roomSettingsUpdated: (
      state,
      action: PayloadAction<{
        configuration: RoomData["configuration"];
        players?: PlayerData[];
      }>,
    ) => {
      if (state.currentRoom) {
        state.currentRoom.configuration = action.payload.configuration;
        if (action.payload.players) {
          state.players = action.payload.players;
          state.currentRoom.players = action.payload.players;
        }
      }
    },
    playerUpdated: (state, action: PayloadAction<PlayerData>) => {
      const existingIndex = state.players.findIndex(
        (p) => p.id === action.payload.id,
      );
      if (existingIndex >= 0) {
        state.players[existingIndex] = {
          ...state.players[existingIndex],
          ...action.payload,
        };
      } else {
        state.players.push(action.payload);
      }
      if (state.currentRoom) {
        state.currentRoom.players = state.players;
      }
      if (state.currentPlayer?.id === action.payload.id) {
        state.currentPlayer = {
          ...state.currentPlayer,
          ...action.payload,
        };
      }
    },
    roomSynced: (state, action: PayloadAction<RoomData>) => {
      state.currentRoom = action.payload;
      state.players = action.payload.players || [];
      if (action.payload.current_player) {
        state.currentPlayer = action.payload.current_player;
      }
    },
    addChatMessage: (state, action: PayloadAction<ChatMessage>) => {
      if (state.messages.some((m) => m.id === action.payload.id)) {
        return;
      }
      if (
        action.payload.kind === "system" &&
        state.messages.some(
          (m) =>
            m.kind === "system" &&
            m.text === action.payload.text &&
            Math.abs(m.sentAt - action.payload.sentAt) < 2000,
        )
      ) {
        return;
      }
      state.messages.push(action.payload);
    },
    clearSession: (state) => {
      state.currentRoom = null;
      state.currentPlayer = null;
      state.players = [];
      state.messages = [];
    },
  },
});

export const {
  setSocketId,
  setSocketConnected,
  setRoom,
  setCurrentPlayer,
  playerJoined,
  playerLeft,
  setPlayers,
  roomSettingsUpdated,
  playerUpdated,
  roomSynced,
  addChatMessage,
  clearSession,
} = gameSlice.actions;

export default gameSlice.reducer;
