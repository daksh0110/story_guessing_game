import { useEffect } from "react";
import { socket, joinSocketRoom } from "@/utils/socket";
import {
  applyGameStarted,
  applyPhaseChanged,
  applySceneCard,
  getCurrentPlayerId,
  refreshRoomFromBackend,
  syncRoomFromBackend,
} from "@/services/roomService";
import { appendRemoteEvent } from "@/services/drawingChannel";
import { useAppDispatch } from "@/store";
import {
  playerJoined,
  playerLeft,
  playerUpdated,
  roomSettingsUpdated,
  roomSynced,
  setSocketConnected,
  setSocketId,
} from "@/store/slices/gameSlice";
import type {
  PhaseChangedResponse,
  PlayerData,
  RoomData,
  StartGameResponse,
} from "@/types/api";
import type { DrawingEvent } from "@/types/events";

/**
 * Custom hook to initialize and manage the global Socket.IO connection and room event listeners.
 */
export function useGameSocket() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    socket.connect();

    const joinActiveRoomIfPresent = () => {
      const hash = window.location.hash;
      const match = hash.match(/#\/(?:lobby|game)\/([A-Za-z0-9]+)/);
      if (match) {
        const code = match[1].toUpperCase();
        const pId = getCurrentPlayerId();
        const numId = pId && !isNaN(Number(pId)) ? Number(pId) : undefined;
        joinSocketRoom(code, numId);
      }
    };

    const handleConnect = () => {
      dispatch(setSocketConnected(true));
      dispatch(setSocketId(socket.id ?? null));

      socket.emit(
        "client.ping",
        { message: "Hello from frontend" },
        (response: { event: string; server_time: string }) => {
          console.log("Socket connected, ping response:", response);
        },
      );

      joinActiveRoomIfPresent();
    };

    const handleDisconnect = () => {
      dispatch(setSocketConnected(false));
      dispatch(setSocketId(null));
    };

    const handleConnectError = (error: Error) => {
      console.error("Connection failed:", error.message);
      dispatch(setSocketConnected(false));
    };

    const handleHashChange = () => {
      if (socket.connected) {
        joinActiveRoomIfPresent();
      }
    };

    const handlePlayerJoined = (data: {
      player: PlayerData;
      room_code: string;
    }) => {
      if (data?.player) {
        dispatch(playerJoined(data.player));
      }
      if (data?.room_code) {
        refreshRoomFromBackend(data.room_code);
      }
    };

    const handlePlayerLeft = (data: {
      player_id: number;
      name: string;
      room_code: string;
    }) => {
      if (data?.player_id) {
        dispatch(playerLeft({ player_id: data.player_id }));
      }
      if (data?.room_code) {
        refreshRoomFromBackend(data.room_code);
      }
    };

    const handleSettingsUpdated = (data: {
      room_code: string;
      configuration: RoomData["configuration"];
      players?: PlayerData[];
    }) => {
      if (data?.configuration) {
        dispatch(
          roomSettingsUpdated({
            configuration: data.configuration,
            players: data.players,
          }),
        );
      }
      if (data?.room_code) {
        refreshRoomFromBackend(data.room_code);
      }
    };

    const handlePlayerUpdated = (data: {
      player?: PlayerData;
      players?: PlayerData[];
      room_code: string;
    }) => {
      if (data?.player) {
        dispatch(playerUpdated(data.player));
      }
      if (data?.room_code) {
        refreshRoomFromBackend(data.room_code);
      }
    };

    const handleRoomSynced = (data: RoomData) => {
      if (data?.code) {
        dispatch(roomSynced(data));
        syncRoomFromBackend(data);
      }
    };

    const handleGameStarted = (data: StartGameResponse) => {
      if (data?.room_code) {
        applyGameStarted(data);
      }
    };

    const handleSceneCard = (data: { role: string; prompt: string | null }) => {
      const match = window.location.hash.match(/#\/(?:lobby|game)\/([A-Za-z0-9]+)/);
      if (match && data?.prompt) {
        applySceneCard(match[1], data.prompt);
      }
    };

    const handleDrawingEvent = (data: DrawingEvent) => {
      appendRemoteEvent(data);
    };

    const handlePhaseChanged = (data: PhaseChangedResponse) => {
      if (data?.room_code) {
        try {
          applyPhaseChanged(data);
        } catch {
          refreshRoomFromBackend(data.room_code);
        }
      }
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleConnectError);
    socket.on("room.player_joined", handlePlayerJoined);
    socket.on("room.player_left", handlePlayerLeft);
    socket.on("room.settings_updated", handleSettingsUpdated);
    socket.on("room.player_updated", handlePlayerUpdated);
    socket.on("room.synced", handleRoomSynced);
    socket.on("room.game_started", handleGameStarted);
    socket.on("player.scene_card", handleSceneCard);
    socket.on("drawing.event", handleDrawingEvent);
    socket.on("room.phase_changed", handlePhaseChanged);
    window.addEventListener("hashchange", handleHashChange);

    return () => {
      window.removeEventListener("hashchange", handleHashChange);
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleConnectError);
      socket.off("room.player_joined", handlePlayerJoined);
      socket.off("room.player_left", handlePlayerLeft);
      socket.off("room.settings_updated", handleSettingsUpdated);
      socket.off("room.player_updated", handlePlayerUpdated);
      socket.off("room.synced", handleRoomSynced);
      socket.off("room.game_started", handleGameStarted);
      socket.off("player.scene_card", handleSceneCard);
      socket.off("drawing.event", handleDrawingEvent);
      socket.off("room.phase_changed", handlePhaseChanged);
      socket.disconnect();
    };
  }, [dispatch]);
}
