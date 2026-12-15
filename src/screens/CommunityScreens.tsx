import { useState } from "react";
import PhaserSceneBanner from "@/components/game/PhaserSceneBanner";

const shell = "mx-auto w-full max-w-6xl px-1 py-1 text-[#173d2c] sm:px-2";
const players = [
  { rank: 2, name: "MintFrog", title: "Master Sketcher", wins: 38, accuracy: "91%", points: "12,840", tone: "bg-[#d8f3dc]" },
  { rank: 1, name: "ForestFox", title: "Grand Storyteller", wins: 46, accuracy: "94%", points: "14,920", tone: "bg-[#0b3024]" },
  { rank: 3, name: "CreamCat", title: "Lead Detective", wins: 34, accuracy: "89%", points: "11,450", tone: "bg-[#fff1d6]" },
];
const rankedPlayers = [...players].sort((a, b) => a.rank - b.rank);
const challengers = [
  { rank: 4, name: "MossBear", title: "Cozy Illustrator", games: "29 games", accuracy: "85% acc", points: "9,820" },
  { rank: 5, name: "BarnOwl", title: "Night Sketcher", games: "24 games", accuracy: "82% acc", points: "8,640" },
  { rank: 6, name: "PineHopper", title: "Speed Guesser", games: "19 games", accuracy: "79% acc", points: "7,310" },
];
const profileStats = [
  ["Games played", "46", "28 Drawer · 18 Guesser"],
  ["Stories solved", "39", "85% team solve rate"],
  ["Avg accuracy", "94%", "Top 3% this season"],
  ["Best streak", "7", "rounds in a row"],
];
const profileBadges = [
  ["⚡", "Speed Sketcher", "Finished under 30s"],
  ["🧠", "Mind Reader", "95%+ story match"],
  ["🎉", "Party Host", "Hosted 10+ rooms"],
  ["🎨", "Full Palette", "Used all 4 inks"],
];

export function LeaderboardScreen() {
  return (
    <div className={shell}>
      <PhaserSceneBanner
        variant="leaderboard"
        title="Woodland Cup"
        subtitle="Climb the ranks with your best drawings and story guesses."
        detail="SEASON 04 · WEEKLY CHALLENGE"
      />

      <section className="mt-5 rounded-[24px] border-2 border-[#1B4332] bg-[#0B3024] p-4 text-white shadow-[0_6px_0_#071E17] sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#F4A261]">
              ARCADE MODE / RANKED
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
              Hall of Storytellers
            </h1>
          </div>
          <span className="inline-flex items-center gap-2 rounded-lg border border-[#F4A261]/60 bg-[#1B4332] px-3 py-2 font-mono text-xs font-bold text-[#FFF1D6]">
            <span className="material-symbols-outlined text-base text-[#F4A261]" aria-hidden="true">
              military_tech
            </span>
            WEEK 04
          </span>
        </div>

        <div
          aria-label="Top three players"
          className="grid items-end gap-3 sm:grid-cols-3"
        >
          {rankedPlayers.map((player) => {
            const champion = player.rank === 1;
            const medal = player.rank === 1 ? "🥇" : player.rank === 2 ? "🥈" : "🥉";
            return (
              <article
                key={player.rank}
                className={`relative overflow-hidden rounded-[20px] border-2 p-4 text-center shadow-[0_5px_0_rgba(0,0,0,.25)] ${
                  champion
                    ? "border-[#F4A261] bg-[#F4A261] text-[#092A20] sm:-translate-y-2"
                    : "border-[#52B788]/50 bg-[#164936] text-white"
                }`}
              >
                <span className="absolute right-3 top-2 font-mono text-xs font-bold opacity-60">
                  RANK {String(player.rank).padStart(2, "0")}
                </span>
                <span className="mx-auto mb-2 flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-white/50 bg-[#D8F3DC] text-4xl shadow-sm">
                  {player.rank === 1 ? "🦊" : player.rank === 2 ? "🐸" : "🐱"}
                </span>
                <p className="font-mono text-xs font-bold tracking-wide">
                  {medal} {player.rank === 1 ? "CUP CHAMPION" : "TOP PLAYER"}
                </p>
                <h2 className="mt-1 font-display text-xl font-bold">
                  {player.name}
                </h2>
                <p className="text-xs opacity-80">{player.title}</p>
                <div className="mt-4 flex items-end justify-between border-t border-current/20 pt-3">
                  <span className="text-left text-[10px] font-bold uppercase opacity-70">
                    High score
                  </span>
                  <span className="font-mono text-xl font-bold">
                    {player.points}
                  </span>
                </div>
                <p className="mt-1 text-[10px] font-semibold opacity-75">
                  {player.wins} wins · {player.accuracy} accuracy
                </p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="mt-5 overflow-hidden rounded-[22px] border-2 border-[#1B4332] bg-[#123D2D] text-white shadow-[0_5px_0_#071E17]">
        <div className="flex items-center justify-between gap-3 border-b border-[#52B788]/30 px-4 py-3 sm:px-5">
          <div>
            <h2 className="font-display text-xl font-bold">Next challengers</h2>
            <p className="font-mono text-[9px] font-bold tracking-[0.16em] text-[#86AF99]">
              SCOREBOARD / SAMPLE SEASON DATA
            </p>
          </div>
          <span className="material-symbols-outlined text-2xl text-[#F4A261]" aria-hidden="true">
            leaderboard
          </span>
        </div>
        <ol className="divide-y divide-[#52B788]/20">
          {challengers.map((player) => (
            <li
              key={player.rank}
              className="grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:grid-cols-[3rem_minmax(0,1fr)_5rem_5rem_6rem] sm:px-5"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#52B788]/30 bg-[#1B4332] font-mono text-sm font-bold text-[#F4A261]">
                {String(player.rank).padStart(2, "0")}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-display font-semibold">
                  {player.name}
                </span>
                <span className="block truncate text-xs text-[#86AF99]">
                  {player.title}
                </span>
              </span>
              <span className="hidden text-xs text-[#D8F3DC] sm:block">
                {player.games}
              </span>
              <span className="hidden font-mono text-xs text-[#D8F3DC] sm:block">
                {player.accuracy}
              </span>
              <span className="font-mono text-sm font-bold text-[#F4A261]">
                {player.points}
              </span>
            </li>
          ))}
        </ol>
      </section>
      <p className="mt-3 text-center font-mono text-[9px] font-semibold tracking-wide text-[#64716A]">
        LEADERBOARD DISPLAY DATA IS A DESIGN PREVIEW
      </p>
    </div>
  );
}

export function PlayerProfileScreen() {
  const sketches = [
    { title: "A cat chef flips pancakes onto the floor.", score: "92%", reactions: 12, art: "🍳" },
    { title: "A raccoon astronaut eyes a cheese moon.", score: "89%", reactions: 9, art: "🚀" },
  ];

  return (
    <div className={shell}>
      <PhaserSceneBanner
        variant="profile"
        title="Player Loadout"
        subtitle="Your records, unlocked badges, and collected story frames."
        detail="WOODLAND STUDIO · PLAYER CARD"
      />

      <section className="mt-5 grid gap-4 rounded-[24px] border-2 border-[#F4A261]/70 bg-[#0B3024] p-4 text-white shadow-[0_7px_0_#071E17] sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-center sm:p-6">
        <div className="relative mx-auto flex h-24 w-24 items-center justify-center rounded-[26px] border-4 border-[#F4A261] bg-[#D8F3DC] text-6xl shadow-[0_5px_0_#8F4C24] sm:mx-0">
          🦊
          <span className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[#0B3024] bg-[#F4A261] font-mono text-xs font-bold text-[#092A20]">
            01
          </span>
        </div>
        <div className="text-center sm:text-left">
          <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#F4A261]">
            GRAND STORYTELLER / WOODLAND STUDIO
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">
            ForestFox
          </h1>
          <p className="mt-1 text-sm text-[#B9D4C4]">
            @forestfox · Favorite deck: Comedy
          </p>
        </div>
        <div className="rounded-xl border border-[#F4A261]/50 bg-[#1B4332] px-5 py-3 text-center">
          <p className="font-mono text-[9px] font-bold tracking-[0.16em] text-[#86AF99]">
            SEASON SCORE
          </p>
          <p className="font-mono text-2xl font-bold text-[#F4A261]">
            14,920
          </p>
          <p className="text-[10px] font-semibold text-[#D8F3DC]">TOP 3%</p>
        </div>
      </section>

      <section
        aria-label="Player stats"
        className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-4"
      >
        {profileStats.map(([label, value, detail]) => (
          <article
            key={label}
            className="rounded-[18px] border-2 border-[#1B4332] bg-[#123D2D] p-3 text-white shadow-[0_4px_0_#071E17] sm:p-4"
          >
            <p className="font-mono text-[9px] font-bold uppercase tracking-wide text-[#86AF99]">
              {label}
            </p>
            <p className="mt-1 font-display text-3xl font-bold text-[#F4A261]">
              {value}
            </p>
            <p className="mt-1 text-[10px] leading-snug text-[#D8F3DC]">
              {detail}
            </p>
          </article>
        ))}
      </section>

      <div className="mt-5 grid gap-4 lg:grid-cols-[1.15fr_.85fr]">
        <section className="rounded-[22px] border-2 border-[#1B4332] bg-[#0B3024] p-4 text-white shadow-[0_5px_0_#071E17] sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[9px] font-bold tracking-[0.16em] text-[#F4A261]">
                COLLECTION / 02 FRAMES
              </p>
              <h2 className="font-display text-xl font-bold">Storybook loot</h2>
            </div>
            <span className="material-symbols-outlined text-2xl text-[#F4A261]" aria-hidden="true">
              auto_stories
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {sketches.map((sketch) => (
              <article
                key={sketch.title}
                className="overflow-hidden rounded-[18px] border-2 border-[#52B788]/40 bg-[#FDF9F1] text-[#173D2C] shadow-[0_4px_0_#071E17]"
              >
                <div className="flex h-24 items-center justify-center border-b-2 border-[#1B4332] bg-[#D8F3DC] text-6xl">
                  {sketch.art}
                </div>
                <div className="p-3">
                  <h3 className="font-display text-base font-bold leading-snug">
                    {sketch.title}
                  </h3>
                  <p className="mt-2 flex items-center justify-between border-t border-[#C1C8C2] pt-2 font-mono text-[10px] font-bold">
                    <span>{sketch.score} MATCH</span>
                    <span>{sketch.reactions} REACTIONS</span>
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-[22px] border-2 border-[#1B4332] bg-[#123D2D] p-4 text-white shadow-[0_5px_0_#071E17] sm:p-5">
          <div className="mb-2 flex items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[9px] font-bold tracking-[0.16em] text-[#F4A261]">
                ACHIEVEMENTS / 04 OF 08
              </p>
              <h2 className="font-display text-xl font-bold">Unlocked badges</h2>
            </div>
            <span className="material-symbols-outlined text-2xl text-[#F4A261]" aria-hidden="true">
              military_tech
            </span>
          </div>
          <ul className="divide-y divide-[#52B788]/25">
            {profileBadges.map(([icon, title, detail]) => (
              <li key={title} className="flex items-center gap-3 py-2.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#F4A261]/60 bg-[#1B4332] text-2xl">
                  {icon}
                </span>
                <span className="min-w-0">
                  <span className="block font-display font-semibold">{title}</span>
                  <span className="block text-xs text-[#B9D4C4]">{detail}</span>
                </span>
                <span className="material-symbols-outlined ml-auto text-lg text-[#F4A261]" aria-hidden="true">
                  check_circle
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <p className="mt-3 text-center font-mono text-[9px] font-semibold tracking-wide text-[#64716A]">
        PROFILE RECORDS ARE SAMPLE DESIGN DATA
      </p>
    </div>
  );
}


export function StoryGalleryScreen() {
  const [filter, setFilter] = useState("All Stories");
  const stories = [
    { type: "Comedy", score: "92%", code: "JMR5", sentence: "A cat chef flips pancakes onto the floor.", drawer: "ForestFox", guesser: "CreamCat", emoji: "🍳" },
    { type: "Sci-Fi", score: "89%", code: "K9P2", sentence: "A raccoon astronaut eyes a cheese moon.", drawer: "MintFrog", guesser: "MossBear", emoji: "🚀" },
    { type: "Comedy", score: "95%", code: "P4W8", sentence: "A jazz frog solos on a lilypad stage.", drawer: "BarnOwl", guesser: "ForestFox", emoji: "🎷" },
    { type: "Cozy", score: "87%", code: "C2L6", sentence: "A sleepy bear runs a tiny bookshop.", drawer: "CreamCat", guesser: "MintFrog", emoji: "📚" },
  ];
  const visible = filter === "All Stories" ? stories : stories.filter(s => s.type === filter);
  const filters = ["All Stories", "Comedy", "Sci-Fi", "Cozy"];

  return (
    <div className={shell}>
      <PhaserSceneBanner
        variant="gallery"
        title="Storybook Vault"
        subtitle="Browse the comic panels your parties have unlocked."
        detail="COLLECTION MODE · SORT BY STORY TYPE"
      />

      <section className="mt-5 rounded-[22px] border-2 border-[#1B4332] bg-[#0B3024] p-4 text-white shadow-[0_5px_0_#071E17] sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[9px] font-bold tracking-[0.16em] text-[#F4A261]">
              INVENTORY / {visible.length} FRAMES FOUND
            </p>
            <h1 className="font-display text-2xl font-bold">Collected stories</h1>
          </div>
          <span className="material-symbols-outlined text-3xl text-[#F4A261]" aria-hidden="true">
            collections_bookmark
          </span>
        </div>
        <div className="mt-4 flex flex-wrap gap-2" aria-label="Filter stories">
          {filters.map((item) => {
            const selected = filter === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => setFilter(item)}
                aria-pressed={selected}
                className={`rounded-xl border-2 px-3 py-2 text-xs font-bold transition-colors sm:px-4 sm:text-sm ${
                  selected
                    ? "border-[#F4A261] bg-[#F4A261] text-[#092A20] shadow-[0_3px_0_#8F4C24]"
                    : "border-[#52B788]/40 bg-[#1B4332] text-[#D8F3DC] hover:border-[#F4A261]/70"
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </section>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {visible.map((story, index) => (
          <article
            key={story.code}
            className="overflow-hidden rounded-[22px] border-[3px] border-[#1B4332] bg-[#FDF9F1] shadow-[0_6px_0_#071E17]"
          >
            <div className="relative flex min-h-40 items-center justify-center overflow-hidden border-b-[3px] border-[#1B4332] bg-[#D8F3DC] sm:min-h-48">
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-30"
                style={{
                  backgroundImage: "radial-gradient(#006c48 1px, transparent 1px)",
                  backgroundSize: "16px 16px",
                }}
              />
              <span className="relative z-10 drop-shadow-md" style={{ fontSize: "5rem" }}>
                {story.emoji}
              </span>
              <span className="absolute left-3 top-3 rounded-lg border-2 border-[#1B4332] bg-[#F4A261] px-2.5 py-1 font-mono text-[10px] font-bold text-[#092A20]">
                FRAME {String(index + 1).padStart(2, "0")}
              </span>
              <span className="absolute right-3 top-3 rounded-lg border border-[#1B4332]/25 bg-[#FDF9F1]/90 px-2.5 py-1 text-[10px] font-bold text-[#173D2C]">
                {story.type.toUpperCase()} SET
              </span>
            </div>
            <div className="p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[10px] font-bold tracking-wide text-[#64716A]">
                  ROOM {story.code}
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg bg-[#D8F3DC] px-2.5 py-1 font-mono text-xs font-bold text-[#006C48]">
                  <span className="material-symbols-outlined text-sm" aria-hidden="true">
                    auto_awesome
                  </span>
                  {story.score} MATCH
                </span>
              </div>
              <h2 className="mt-3 font-display text-xl font-bold leading-snug text-[#123D2D]">
                {story.sentence}
              </h2>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t-2 border-dashed border-[#C1C8C2] pt-3 text-xs font-semibold text-[#414844]">
                <span>✏️ {story.drawer}</span>
                <span>💡 {story.guesser}</span>
              </div>
            </div>
          </article>
        ))}
      </div>
      <p className="mt-3 text-center font-mono text-[9px] font-semibold tracking-wide text-[#64716A]">
        STORY FRAMES ARE SAMPLE DESIGN DATA · LIVE COLLECTIONS REQUIRE A GALLERY SERVICE
      </p>
    </div>
  );
}
