# StoryFrames — Frontend

A real-time multiplayer collaborative drawing and story-guessing party game built with a classic tabletop arcade UI.

---

## How the Game Works

1. **Lobby (`#/lobby/:code`)**: Players create a room or join with a 4-character code / invite link (`#/join/:code`), choose **Drawer** or **Guesser**, and ready up.
2. **Planning**: Drawers receive **one shared secret story sentence** and use **Team Chat** to coordinate who draws each part.
3. **Drawing**: Drawers sketch live on their panels while Guessers watch the drawings appear in real time.
4. **Guessing**: Canvases lock and auto-submit when time expires. Guessers discuss and submit their **Final Guess** (the round advances immediately once all Guessers submit, or when the guessing timer runs out).
5. **Gallery / Reveal**: The secret story, all comic panels, submitted guesses, semantic similarity scores, team average, cumulative scoreboard, and round history are revealed.

---

## Tech Stack

### Frontend (`story_guessing_game`)
- **Framework**: React 19, TypeScript, Vite 8
- **Styling & Animation**: Tailwind CSS v4 (`@tailwindcss/vite`), Framer Motion
- **State & Networking**: Redux Toolkit (`@reduxjs/toolkit`, `react-redux`), RTK Query, Socket.IO Client (`socket.io-client`)
- **Drawing Engine**: `perfect-freehand`

### Backend (`story_guessing_game_backend`)
- **API & WebSockets**: FastAPI, Uvicorn, `python-socketio` (ASGI)
- **Database & Migrations**: PostgreSQL, SQLAlchemy 2, Alembic
- **Validation & Config**: Pydantic v2, `pydantic-settings`
- **Semantic Guess Scoring**: `fastembed` (`sentence-transformers/all-MiniLM-L6-v2` via ONNX Runtime) + NumPy cosine similarity
- **Deployment**: Docker & Docker Compose

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Configuration
Create a `.env` file in the project root if your backend is not running on `http://localhost:8000`:

```env
VITE_BACKEND_URL=http://localhost:8000
```

> When `VITE_BACKEND_URL` is omitted, the frontend defaults to `http://localhost:8000` for both REST API calls and Socket.IO connections.

### 3. Run Locally
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite development server |
| `npm run build` | Type-check (`tsc -b`) and build production bundle into `dist/` |
| `npm run lint` | Run ESLint across the project |
| `npm run preview` | Preview the production `dist/` build locally |

---

## Project Structure

```text
src/
├── assets/          # Hero illustrations and SVG icons
├── components/
│   ├── game/        # RoomChat, TeamPanel, DrawingTile, CountdownTimer, modals
│   ├── layout/      # AppLayout (arcade cabinet shell), StatusCard
│   └── ui/          # Tactile arcade Button, Card, TextField, OptionGroup, DrawingCanvas
├── constants/       # Game settings, difficulty durations, Framer Motion easing
├── context/         # SessionProvider (nickname persistence)
├── hooks/           # useGameSocket, useRoom, useCountdown, useDrawingStrokes, useHashRoute
├── screens/         # HomeScreen, CreateLobbyScreen, LobbyScreen, DrawingScreen, GalleryScreen
├── services/        # roomService, RTK Query API slices, drawingChannel, tab identity
├── store/           # Redux store & gameSlice (room, players, chat messages, socket status)
├── types/           # TypeScript interfaces & const enums (RoomStatus, ChatScope, Stroke)
└── utils/           # Socket.IO client helpers, stroke path math, validation, storage
```
