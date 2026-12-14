# Story Guessing Game — Frontend Context (`story_guessing_game`)

## 1. Tech Stack & Tooling
- **Framework**: React `19.2.8` + TypeScript `~6.0.2` + Vite `8.3.0`
- **State Management**: Redux Toolkit (`@reduxjs/toolkit`) + `react-redux`, plus localStorage-backed room cache (`roomService.ts`) for UI reactivity
- **Real-time**: `socket.io-client` (`^4.8.4`)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`), `clsx`
- **Drawing Engine**: `perfect-freehand` (`^1.2.3`)
- **Scripts** (`package.json`):
  - `npm run dev` — Vite dev server
  - `npm run build` — `tsc -b && vite build`
  - `npm run lint` — `eslint .`
  - `npm run preview` — Vite preview server

### Important TypeScript Constraints
- `tsconfig.app.json` uses `"erasableSyntaxOnly": true` and `"verbatimModuleSyntax": true`:
  - Do **not** use TypeScript `enum` — use `as const` objects + union types (like `RoomStatus` and `ChatScope` in `src/types/game.ts`).
  - Always use `import type` for type-only imports.
  - When passing `onChange` to generic `<OptionGroup>`, use inline callbacks `(val) => setState(val)` rather than passing React's `Dispatch<SetStateAction<T>>` directly so JSX generic inference does not fall back to `string | number`.

---

## 2. Environment Variables
- `VITE_BACKEND_URL` — Backend HTTP & Socket.IO base URL (defaults to `http://localhost:8000` in `src/utils/socket.ts`, `src/services/api/apiSlice.ts`, and `src/services/roomService.ts`).

---

## 3. Routing & Screens
Hash-based routing (`src/hooks/useHashRoute.ts`):
- `#/` → `src/screens/HomeScreen.tsx` (set display name, navigate to Create or Join; uses local hero asset `src/assets/images/hero-woodland.jpg` with `hero.png` fallback)
- `#/create` → `src/screens/CreateLobbyScreen.tsx` (create room or join room card)
- `#/join` or `#/join/:code` → `src/screens/JoinLobbyScreen.tsx` (inline display name input + room code + role picker, supports direct invite links `#/join/ABCD`)
- `#/lobby/:code` → `src/screens/LobbyScreen.tsx` (teams, ready toggle, host settings modal, invite link copy via `RoomCodeBadge`, room chat, start game)
- `#/game/:code` → `src/screens/GameScreen.tsx`, which switches on `room.status`:
  - `RoomStatus.PLANNING` / `RoomStatus.DRAWING` / `RoomStatus.GUESSING` → `src/screens/DrawingScreen.tsx`
  - `RoomStatus.GALLERY` → `src/screens/GalleryScreen.tsx`

---

## 4. State, Persistence & Socket Architecture

### Client Identity & Storage
- **Display Name**: `localStorage` key `storyframes:username` (`src/context/SessionProvider.tsx`)
- **Player ID**: `sessionStorage` key `storyframes:player-id` (`src/services/identity.ts`) — tab-scoped so multiple tabs can act as separate players; cleared by `clearCurrentPlayerId()` on `leaveRoom`.
- **Room Cache**: `localStorage` (`src/services/roomService.ts`) synced with backend REST/Socket responses.

### Redux Store (`src/store/`)
- `src/store/index.ts` — configures store with `apiSlice` and `gameSlice`.
- `src/store/slices/gameSlice.ts`:
  - Holds `currentRoom`, `currentPlayer`, `players`, `messages: ChatMessage[]`, `socketId`, `socketConnected`.
  - `ChatMessage` includes `id`, `kind: "chat" | "system"`, `playerId?`, `senderName?`, `text`, `scope?: ChatScope`, `sentAt`.
  - `addChatMessage` deduplicates by `id` and deduplicates identical `kind === "system"` messages within `2000ms`.
  - `clearSession` resets room, player, players, and chat messages on leave.

### Socket Lifecycle (`src/utils/socket.ts` & `src/hooks/useGameSocket.ts`)
- `useGameSocket()` is mounted once in `src/App.tsx`.
- **Handled Server Events**:
  - `connect`, `disconnect`, `connect_error`
  - `room.player_joined`, `room.player_left`, `room.player_updated`, `room.settings_updated`, `room.synced`
  - `room.game_started`, `player.scene_card`, `drawing.event`, `room.phase_changed`, `room.round_finished`, `room.chat_message`
- **Important Pattern in `src/services/roomService.ts`**:
  - `setReady`, `setTeam`, `updateRoomSettings`, and `leaveRoom` emit via Socket.IO when `socket.connected` is `true`, and only fall back to HTTP `fetch` when the socket is disconnected (avoiding duplicate broadcasts).

---

## 5. Key Domain Types (`src/types/game.ts`)
- `Team`: `"artists" | "guessers"` (UI labels: `"Drawer"` / `"Guesser"`)
- `Difficulty`: `"Easy" | "Medium" | "Hard"`
- `RoomStatus`: `LOBBY ("lobby")`, `PLANNING ("planning")`, `DRAWING ("drawing")`, `GUESSING ("guessing")`, `GALLERY ("gallery")`
- `ChatScope`: `TEAM ("team")`, `ROOM ("room")`

---

## 6. Key Components (`src/components/`)
- **Game**:
  - `RoomChat.tsx`: In-memory chat across Lobby & Game phases; includes **Team / All** scope toggle (`ChatScope.TEAM` vs `ChatScope.ROOM`) during active rounds (`PLANNING`, `DRAWING`, `GUESSING`), `Team`/`All` badges on messages, **Submit as Final Guess** button during `GUESSING` (for Guessers), and auto-submission listener for `round.request_final_guess`.
  - `CountdownTimer.tsx`, `ScenePromptCard.tsx`, `TeamPanel.tsx`, `RoomCodeBadge.tsx`, `SyncRoomButton.tsx`, `LobbySettingsModal.tsx`, `DrawingTile.tsx`, `DrawingLightbox.tsx`.
- **Drawing**:
  - `DrawingCanvas.tsx`, `StrokePreview.tsx` (`perfect-freehand` stroke rendering & live `drawing.event` broadcasting via `src/services/drawingChannel.ts`).
- **UI**:
  - `Button.tsx` (`primary`, `secondary`, `ghost`, `danger`), `Card.tsx`, `Icon.tsx`, `OptionGroup.tsx`, `TextField.tsx`.
