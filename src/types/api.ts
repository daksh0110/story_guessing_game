import type { RoomStatus } from "./game";

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  data?: {
    errors?: Array<{
      loc?: (string | number)[];
      msg?: string;
      type?: string;
    }>;
  } | null;
}

export interface RoomConfiguration {
  category: string;
  max_players: number;
  difficulty: "easy" | "medium" | "hard" | string;
}

export interface PlayerData {
  id: number;
  name: string;
  room_id: number;
  is_host: boolean;
  connected: boolean;
  sid?: string | null;
  created_at?: string | null;
  disconnected_at?: string | null;
  role?: string | null;
  ready?: boolean;
}

export interface RoomData {
  id: number;
  code: string;
  configuration: RoomConfiguration;
  players: PlayerData[];
  current_player?: PlayerData | null;
  status?:RoomStatus
}

export interface CreateRoomRequest {
  player_name: string;
  configuration: RoomConfiguration;
  socket_id?: string | null;
  role?: string | null;
}

export interface JoinRoomRequest {
  player_name: string;
  code: string;
  socket_id?: string | null;
  role?: string | null;
}

export interface UpdateSettingsRequest {
  category?: string;
  difficulty?: string;
  max_players?: number;
}

export interface UpdatePlayerRoleRequest {
  player_id: number;
  role: string;
  ready?: boolean;
}

export interface UpdatePlayerReadyRequest {
  player_id: number;
  ready: boolean;
}

export interface CreatePlayerRequest {
  name: string;
  room_id?: number | null;
  room_code?: string | null;
  socket_id?: string | null;
  is_host?: boolean;
}

export interface AssociateSocketRequest {
  player_id: number;
  socket_id: string;
  room_code?: string | null;
}


export interface StartGamePlayerData {
  id: number;
  name?: string;
  role: "artists" | "guessers" | string;
}
export interface StartGameResponse {
  room_code: string;
  status: RoomStatus;
  round_time: string | number; 
  players_data: StartGamePlayerData[];
}

export interface PhaseChangedResponse {
  room_code: string;
  status: RoomStatus;
  round_ends_at: string | number;
}

export interface RoundFinishedResponse {
  room_code: string;
  status: RoomStatus;
  sentence: string;
  scenes: Record<string, string>;
  drawings: Record<string, any[]>;
  guesses: Array<{
    player_id: number;
    name: string;
    guess: string;
    score?: number;
  }>;
  team_score?: number;
  player_scores?: Record<string, number>;
  round_history?: Array<{
    round_number: number;
    sentence: string;
    team_score: number;
  }>;
}