import type { Stroke } from "@/types/drawing";

export type Team = "artists" | "guessers";

export type Difficulty = "Easy" | "Medium" | "Hard";

export type Category =
  | "Comedy"
  | "Fantasy"
  | "Family Friendly"
  | "Adventure"
  | "Sci-Fi"
  | "Mystery"
  | "Animals"
  | "School"
  | "Office"
  | "Random Chaos";

export const RoomStatus = {
  LOBBY: "lobby",
  PLANNING: "planning",
  DRAWING: "drawing",
  GUESSING: "guessing",
  GALLERY: "gallery",
} as const;

export type RoomStatus = (typeof RoomStatus)[keyof typeof RoomStatus];

export const ChatScope = {
  TEAM: "team",
  ROOM: "room",
} as const;

export type ChatScope = (typeof ChatScope)[keyof typeof ChatScope];

export type RoomSettings = {
  category: Category;
  difficulty: Difficulty;
  maxPlayers: number;
};

export type Player = {
  id: string;
  name: string;
  team: Team;
  ready: boolean;
  joinedAt: number;
};

export type RoundGuess = {
  player_id: number;
  name: string;
  guess: string;
  score?: number;
};

export type RoundHistoryEntry = {
  round_number: number;
  sentence: string;
  team_score: number;
};

export type Room = {
  code: string;
  hostId: string;
  status: RoomStatus;
  settings: RoomSettings;
  players: Player[];
  /** Main secret sentence revealed at the end of the round. */
  sentence?: string;
  /** playerId -> scene card text. Private in the real game; shown after the round. */
  scenes: Record<string, string>;
  /** playerId -> submitted strokes. */
  drawings: Record<string, Stroke[]>;
  /** Guesser submissions revealed in the gallery. */
  guesses?: RoundGuess[];
  /** Guesser team's average match percentage (0-100, integer). */
  teamScore?: number;
  /** Cumulative score per playerId across rounds. */
  playerScores?: Record<string, number>;
  /** Score history per completed round. */
  roundHistory?: RoundHistoryEntry[];
  roundEndsAt: number | null;
  createdAt: number;
};
