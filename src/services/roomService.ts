import {
  ROOM_CODE_LENGTH,
  ROOM_RETENTION_MS,
  ROUND_GRACE_MS,
} from "@/constants/game";
import type { Stroke } from "@/types/drawing";
import { RoomStatus, type Player, type Room, type RoomSettings, type Team } from "@/types/game";
import { normalizeRoomCode } from "@/utils/validation";
import {
  getCurrentPlayerId,
  setCurrentPlayerId,
  clearCurrentPlayerId,
} from "@/services/identity";
import { readStoredText } from "@/utils/storage";
import { clearDrawingLog } from "@/services/drawingChannel";
import {
  setPlayerRoleSocket,
  setPlayerReadySocket,
  updateRoomSettingsSocket,
  syncSocketRoom,
  leaveSocketRoom,
  socket,
} from "@/utils/socket";
import type {
  RoomData,
  PlayerData,
  ApiResponse,
  StartGameResponse,
  PhaseChangedResponse,
  RoundFinishedResponse,
} from "@/types/api";

export { getCurrentPlayerId, setCurrentPlayerId, clearCurrentPlayerId };

/**
 * Pure in-memory room store.
 * Nothing is stored in localStorage or sessionStorage.
 * State updates in real time via Socket.IO events and HTTP calls.
 */

const ROOM_CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

type RoomMap = Record<string, Room>;
type Subscriber = () => void;

export class RoomServiceError extends Error {}

const subscribers = new Set<Subscriber>();
let inMemoryRooms: RoomMap = {};

function notifySubscribers() {
  subscribers.forEach((callback) => callback());
}

function loadRooms(): RoomMap {
  return inMemoryRooms;
}

function saveRooms(rooms: RoomMap) {
  inMemoryRooms = rooms;
  notifySubscribers();
}

function pruneStaleRooms(rooms: RoomMap): RoomMap {
  const cutoff = Date.now() - ROOM_RETENTION_MS;

  return Object.fromEntries(
    Object.entries(rooms).filter(([, room]) => room.createdAt >= cutoff),
  );
}

function randomRoomCode(): string {
  return Array.from({ length: ROOM_CODE_LENGTH }, () =>
    ROOM_CODE_CHARS.charAt(Math.floor(Math.random() * ROOM_CODE_CHARS.length)),
  ).join("");
}

function generateRoomCode(rooms: RoomMap): string {
  let code = randomRoomCode();

  while (rooms[code]) {
    code = randomRoomCode();
  }

  return code;
}

function createPlayer(id: string, name: string, team: Team): Player {
  return { id, name, team, ready: false, joinedAt: Date.now() };
}

/** New players join whichever team is smaller. Ties go to the artists. */
function pickTeam(players: Player[]): Team {
  const artistCount = players.filter((p) => p.team === "artists").length;
  const guesserCount = players.length - artistCount;

  return artistCount <= guesserCount ? "artists" : "guessers";
}

function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
}

function requireRoom(rooms: RoomMap, code: string): Room {
  const room = rooms[normalizeRoomCode(code)];

  if (!room) {
    throw new RoomServiceError("No lobby found with that code.");
  }

  return room;
}

function cloneRoom(room: Room): Room {
  return {
    ...room,
    settings: { ...room.settings },
    players: room.players.map((p) => ({ ...p })),
    scenes: { ...room.scenes },
    drawings: { ...room.drawings },
  };
}

function requireCurrentPlayer(room: Room): Player {
  const storedId = getCurrentPlayerId();
  let player = room.players.find((p) => p.id === storedId);

  if (!player) {
    const storedUsername = readStoredText("storyframes:username");
    if (storedUsername) {
      player = room.players.find(
        (p) =>
          p.name.trim().toLowerCase() === storedUsername.trim().toLowerCase(),
      );
      if (player) {
        setCurrentPlayerId(player.id);
      }
    }
  }

  if (!player) {
    throw new RoomServiceError("You are not in this lobby.");
  }

  return player;
}

function requireHost(room: Room) {
  const current = requireCurrentPlayer(room);
  if (room.hostId !== current.id) {
    throw new RoomServiceError("Only the host can do that.");
  }
}

/** The mutator returns `false` when nothing changed, which skips the save. */
function mutateRoom(code: string, mutate: (room: Room) => boolean | void) {
  const rooms = loadRooms();
  const rawRoom = requireRoom(rooms, code);
  const room = cloneRoom(rawRoom);

  if (mutate(room) === false) {
    return;
  }

  rooms[normalizeRoomCode(code)] = room;
  saveRooms({ ...rooms });
}

export async function createRoom(
  hostName: string,
  settings: RoomSettings,
): Promise<Room> {
  const rooms = pruneStaleRooms(loadRooms());
  const code = generateRoomCode(rooms);
  const host = createPlayer(getCurrentPlayerId(), hostName, "artists");

  const room: Room = {
    code,
    hostId: host.id,
    status: RoomStatus.LOBBY,
    settings,
    players: [host],
    scenes: {},
    drawings: {},
    roundEndsAt: null,
    createdAt: Date.now(),
  };

  rooms[code] = room;
  saveRooms(rooms);

  return room;
}

export async function joinRoom(code: string, name: string): Promise<Room> {
  const rooms = loadRooms();
  const room = requireRoom(rooms, code);
  const playerId = getCurrentPlayerId();

  if (room.players.some((p) => p.id === playerId)) {
    return room;
  }

  if (room.status !== RoomStatus.LOBBY) {
    throw new RoomServiceError("This game has already started.");
  }

  if (room.players.length >= room.settings.maxPlayers) {
    throw new RoomServiceError("This lobby is full.");
  }

  room.players.push(createPlayer(playerId, name, pickTeam(room.players)));
  saveRooms(rooms);

  return room;
}

export function syncRoomFromBackend(
  roomData: RoomData,
  currentPlayer?: PlayerData | null,
): Room {
  const rooms = loadRooms();
  const normalized = normalizeRoomCode(roomData.code);
  const existingRoom = rooms[normalized];

  const hostPlayer =
    roomData.players?.find((p) => p.is_host) || roomData.players?.[0];
  const hostId = hostPlayer ? String(hostPlayer.id) : getCurrentPlayerId();

  const formattedDifficulty =
    roomData.configuration?.difficulty?.toLowerCase() === "easy"
      ? "Easy"
      : roomData.configuration?.difficulty?.toLowerCase() === "hard"
        ? "Hard"
        : "Medium";

  const players: Player[] = (roomData.players || []).map((p, idx) => {
    const pId = String(p.id);
    const existingP = existingRoom?.players.find((ep) => ep.id === pId);
    const rawRole = (p as any).role;
    let team: Team;
    if (rawRole === "artists" || rawRole === "drawer" || rawRole === "artist") {
      team = "artists";
    } else if (rawRole === "guessers" || rawRole === "guesser") {
      team = "guessers";
    } else {
      team = existingP?.team ?? (idx % 2 === 0 ? "artists" : "guessers");
    }

    const ready =
      typeof (p as any).ready === "boolean"
        ? (p as any).ready
        : (existingP?.ready ?? false);

    return {
      id: pId,
      name: p.name,
      team,
      ready,
      joinedAt: p.created_at ? Date.parse(p.created_at) : Date.now(),
    };
  });

  const room: Room = {
    code: normalized,
    hostId,
    status: roomData?.status ?? existingRoom?.status ?? RoomStatus.LOBBY,
    settings: {
      category: (roomData.configuration?.category as any) ?? "Comedy",
      difficulty: formattedDifficulty as any,
      maxPlayers: roomData.configuration?.max_players ?? 8,
    },
    players,
    scenes: existingRoom?.scenes ?? {},
    drawings: existingRoom?.drawings ?? {},
    guesses: existingRoom?.guesses,
    teamScore: existingRoom?.teamScore,
    playerScores:
      (roomData.configuration as any)?.player_scores ??
      existingRoom?.playerScores,
    roundHistory:
      (roomData.configuration as any)?.round_history ??
      existingRoom?.roundHistory,
    roundEndsAt: existingRoom?.roundEndsAt ?? null,
    createdAt: existingRoom?.createdAt ?? Date.now(),
  };

  rooms[normalized] = room;
  saveRooms(rooms);
  notifySubscribers();

  if (currentPlayer) {
    setCurrentPlayerId(currentPlayer.id);
  }

  return room;
}

export async function refreshRoomFromBackend(
  code: string,
): Promise<Room | null> {
  const normalized = normalizeRoomCode(code);
  try {
    const backendUrl =
      import.meta.env.VITE_BACKEND_URL ?? "http://localhost:8000";
    const res = await fetch(
      `${backendUrl}/rooms/${encodeURIComponent(normalized)}`,
    );
    if (res.ok) {
      const json = await res.json();
      if (json.success && json.data) {
        return syncRoomFromBackend(json.data);
      }
    }
  } catch (err) {
    console.warn("Could not refresh room from backend:", err);
  }

  return null;
}

export async function getRoom(code: string): Promise<Room | null> {
  const normalized = normalizeRoomCode(code);
  const rooms = loadRooms();
  if (rooms[normalized]) {
    return rooms[normalized];
  }

  return refreshRoomFromBackend(code);
}

/** Calls `callback` whenever any room changes. Returns an unsubscribe function. */
export function subscribeToRooms(callback: Subscriber): () => void {
  subscribers.add(callback);

  return () => {
    subscribers.delete(callback);
  };
}

export async function setReady(code: string): Promise<void> {
  let newReady = false;
  let activePlayerId: string | undefined;

  mutateRoom(code, (room) => {
    const player = requireCurrentPlayer(room);
    player.ready = !player.ready;
    newReady = player.ready;
    activePlayerId = player.id;
  });

  const numId =
    activePlayerId && !isNaN(Number(activePlayerId))
      ? Number(activePlayerId)
      : undefined;

  if (numId !== undefined) {
    setPlayerReadySocket(code, numId, newReady);

    const backendUrl =
      import.meta.env.VITE_BACKEND_URL ?? "http://localhost:8000";
    fetch(
      `${backendUrl}/rooms/${encodeURIComponent(code)}/players/${numId}/ready`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ready: newReady }),
      },
    ).catch((err) => {
      console.warn("Could not sync ready state to backend:", err);
    });
  }
}

export async function setTeam(code: string, team: Team): Promise<void> {
  let activePlayerId: string | undefined;

  mutateRoom(code, (room) => {
    if (room.status !== RoomStatus.LOBBY && room.status !== RoomStatus.GALLERY) {
      throw new RoomServiceError("Teams are locked while a round is running.");
    }

    const player = requireCurrentPlayer(room);
    if (player.ready) {
      throw new RoomServiceError(
        "Cannot switch teams while marked ready. Please unready first.",
      );
    }
    player.team = team;
    activePlayerId = player.id;
  });

  const numId =
    activePlayerId && !isNaN(Number(activePlayerId))
      ? Number(activePlayerId)
      : undefined;

  if (numId !== undefined) {
    setPlayerRoleSocket(code, numId, team);

    const backendUrl =
      import.meta.env.VITE_BACKEND_URL ?? "http://localhost:8000";
    fetch(
      `${backendUrl}/rooms/${encodeURIComponent(code)}/players/${numId}/role`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: team }),
      },
    ).catch((err) => {
      console.warn("Could not sync role to backend:", err);
    });
  }
}

export async function updateRoomSettings(
  code: string,
  settings: Partial<RoomSettings>,
): Promise<Room | null> {
  mutateRoom(code, (room) => {
    requireHost(room);
    if (settings.category) room.settings.category = settings.category;
    if (settings.difficulty) room.settings.difficulty = settings.difficulty;
    if (settings.maxPlayers) room.settings.maxPlayers = settings.maxPlayers;
  });

  const payload: Record<string, unknown> = {};
  if (settings.category) payload.category = settings.category;
  if (settings.difficulty)
    payload.difficulty = settings.difficulty.toLowerCase();
  if (settings.maxPlayers) payload.max_players = settings.maxPlayers;

  updateRoomSettingsSocket(code, payload);

  const backendUrl =
    import.meta.env.VITE_BACKEND_URL ?? "http://localhost:8000";
  try {
    const res = await fetch(
      `${backendUrl}/rooms/${encodeURIComponent(code)}/settings`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
    );
    if (res.ok) {
      const json = await res.json();
      if (json.success && json.data) {
        return syncRoomFromBackend(json.data);
      }
    }
  } catch (err) {
    console.warn("Could not sync settings to backend:", err);
  }

  return getRoom(code);
}

export async function syncRoomNow(code: string): Promise<Room | null> {
  const playerId = getCurrentPlayerId();
  const numId =
    playerId && !isNaN(Number(playerId)) ? Number(playerId) : undefined;
  syncSocketRoom(code, numId).catch(() => {});
  return refreshRoomFromBackend(code);
}

const startGameSocket = (code: string) => {
  socket.emitWithAck(
    "room.game_start",
    {
      code: code.trim().toUpperCase(),
    },
    (response: ApiResponse) => {
      if (!response.success) {
        throw new RoomServiceError(response.message || "Failed to start game");
      }

      return response;
    },
  );
};

export async function startGame(code: string): Promise<void> {
  const response: ApiResponse<StartGameResponse> = await socket.emitWithAck(
    "room.start_game",
    { code: code.trim().toUpperCase() },
  );
  if (!response.success) {
    throw new RoomServiceError(response.message || "Failed to start game");
  }
}

export function applySceneCard(code: string, prompt: string | null): void {
  if (!prompt) return;
  mutateRoom(code, (room) => {
    const playerId = getCurrentPlayerId();
    room.scenes = { ...room.scenes, [playerId]: prompt };
  });
}

export function applyGameStarted(data: StartGameResponse): void {
  mutateRoom(data.room_code, (room) => {
    room.status = data.status;
    room.drawings = {};
    room.scenes = {};
    room.sentence = undefined;
    room.guesses = [];
    room.teamScore = undefined;
    room.roundEndsAt =
      typeof data.round_time === "number"
        ? data.round_time
        : Date.parse(data.round_time);
    if (Array.isArray(data.players_data)) {
      const roleById = new Map(
        data.players_data.map((p) => [String(p.id), p.role]),
      );
      room.players = room.players.map((p) => {
        const nextRole = roleById.get(p.id);
        return nextRole === "artists" || nextRole === "guessers"
          ? { ...p, team: nextRole }
          : p;
      });
    }
    clearDrawingLog(room.code);
  });
}

export function applyPhaseChanged(data: PhaseChangedResponse): void {
  mutateRoom(data.room_code, (room) => {
    room.status = data.status;
    room.roundEndsAt =
      typeof data.round_ends_at === "number"
        ? data.round_ends_at
        : Date.parse(data.round_ends_at);
  });
}

export function applyRoundFinished(data: RoundFinishedResponse): void {
  mutateRoom(data.room_code, (room) => {
    room.status = RoomStatus.GALLERY;
    room.roundEndsAt = null;
    room.sentence = data.sentence;
    room.scenes = { ...room.scenes, ...(data.scenes ?? {}) };
    if (data.drawings && Object.keys(data.drawings).length > 0) {
      room.drawings = { ...room.drawings, ...data.drawings };
    }
    room.guesses = data.guesses ?? [];
    room.teamScore =
      typeof data.team_score === "number"
        ? Math.round(data.team_score)
        : undefined;
    if (data.player_scores) {
      room.playerScores = data.player_scores;
    }
    if (data.round_history) {
      room.roundHistory = data.round_history;
    }
  });
}

export async function submitDrawing(
  code: string,
  strokes: Stroke[],
): Promise<void> {
  let activePlayerId: string | undefined;

  mutateRoom(code, (room) => {
    if (
      (room.status !== RoomStatus.DRAWING &&
        room.status !== RoomStatus.GUESSING) ||
      room.roundEndsAt === null
    ) {
      throw new RoomServiceError("The drawing phase is over.");
    }

    if (
      room.status === RoomStatus.DRAWING &&
      Date.now() > room.roundEndsAt + ROUND_GRACE_MS
    ) {
      throw new RoomServiceError("Time is up.");
    }

    const player = requireCurrentPlayer(room);

    if (player.team !== "artists") {
      throw new RoomServiceError("Only artists can draw.");
    }

    if (room.drawings[player.id] !== undefined) {
      return false;
    }

    room.drawings[player.id] = strokes;
    activePlayerId = player.id;
  });

  if (activePlayerId !== undefined && socket.connected) {
    socket.emit("drawing.final", {
      strokes,
    });
  }
}

/**
 * Moves the round to the gallery once every artist has submitted, or once the
 * timer and grace period have run out. Any client may call it; extra calls are no-ops.
 */
export async function finishRound(code: string): Promise<void> {
  mutateRoom(code, (room) => {
    if (room.status !== RoomStatus.DRAWING || room.roundEndsAt === null) {
      return false;
    }

    const artistIds = room.players
      .filter((p) => p.team === "artists")
      .map((p) => p.id);
    const allSubmitted = artistIds.every(
      (id) => room.drawings[id] !== undefined,
    );
    const graceOver = Date.now() >= room.roundEndsAt + ROUND_GRACE_MS;

    if (!allSubmitted && !graceOver) {
      return false;
    }

    room.status = RoomStatus.GALLERY;
    room.roundEndsAt = null;
  });
}

/** Host sends everyone back to the lobby for another round. */
export async function resetLobby(code: string): Promise<void> {
  mutateRoom(code, (room) => {
    requireHost(room);

    if (room.status !== RoomStatus.GALLERY) {
      return false;
    }

    room.status = RoomStatus.LOBBY;
    room.scenes = {};
    room.drawings = {};
    room.roundEndsAt = null;
    room.players.forEach((player) => {
      player.ready = false;
    });
  });
}

export async function leaveRoom(code: string): Promise<void> {
  const playerId = getCurrentPlayerId();
  const numId =
    playerId && !isNaN(Number(playerId)) ? Number(playerId) : undefined;

  // 1. Notify socket server to leave room and broadcast
  if (numId) {
    leaveSocketRoom(code, numId).catch(() => {});
  }

  // 2. Call backend leave endpoint
  if (numId) {
    try {
      const backendUrl =
        import.meta.env.VITE_BACKEND_URL ?? "http://localhost:8000";
      await fetch(`${backendUrl}/rooms/${encodeURIComponent(code)}/leave`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ player_id: numId }),
      });
    } catch (err) {
      console.warn("Could not call leave endpoint on backend:", err);
    }
  }

  // 3. Update local rooms
  const rooms = loadRooms();
  const room = rooms[normalizeRoomCode(code)];

  if (room) {
    room.players = room.players.filter((p) => p.id !== playerId);

    if (room.players.length === 0) {
      delete rooms[room.code];
    } else if (room.hostId === playerId) {
      room.hostId = room.players[0].id;
    }

    saveRooms(rooms);
  }

  clearCurrentPlayerId();
}
