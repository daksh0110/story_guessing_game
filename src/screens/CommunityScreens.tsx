import React, { useState } from "react";
import { navigateTo } from "@/hooks/useHashRoute";
import PhaserSceneBanner from "@/components/game/PhaserSceneBanner";

const shell = "mx-auto min-h-[100svh] w-full max-w-6xl px-4 py-6 text-[#173d2c] sm:px-8";
const players = [
  { rank: 2, name: "MintFrog", title: "Master Sketcher", wins: 38, accuracy: "91%", points: "12,840", tone: "bg-[#d8f3dc]" },
  { rank: 1, name: "ForestFox", title: "Grand Storyteller", wins: 46, accuracy: "94%", points: "14,920", tone: "bg-[#0b3024]" },
  { rank: 3, name: "CreamCat", title: "Lead Detective", wins: 34, accuracy: "89%", points: "11,450", tone: "bg-[#fff1d6]" },
];

export function LeaderboardScreen() {
  return <div className={shell}>
    <PhaserSceneBanner variant="leaderboard" title="Hall of Storytellers" subtitle="Celebrate the drawers and guessers making the woodland legends." detail="SEASON 04 · WOODLAND CUP" />
    <header className="mb-8 flex items-center justify-between gap-3">
      <button onClick={() => navigateTo("/")} className="font-display text-xl font-bold text-[#0b3024]">✦ StoryFrames</button>
      <nav className="flex gap-2 text-sm font-bold"><button onClick={() => navigateTo("/") } className="rounded-full px-4 py-2 hover:bg-white/60">Play</button><span className="rounded-full bg-[#0b3024] px-4 py-2 text-white">Leaderboard</span><button onClick={() => navigateTo("/profile")} className="rounded-full px-4 py-2 hover:bg-white/60">Profile</button></nav>
    </header>
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#a56836]">Season 04 · Woodland Cup</p><h1 className="mt-2 font-display text-4xl font-bold sm:text-5xl">Hall of Storytellers</h1><p className="mt-2 text-sm text-[#64776b]">A showcase of the sample standings from the Stitch design.</p></div><div className="rounded-full border border-[#c1c8c2] bg-white p-1 text-xs font-bold"><span className="inline-block rounded-full bg-[#0b3024] px-4 py-2 text-white">This Week</span><span className="inline-block px-4 py-2">All Time</span><span className="inline-block px-4 py-2">Friends</span></div></div>
    <section className="grid items-end gap-4 md:grid-cols-3">{players.map(p=><article key={p.rank} className={`rounded-2xl border-2 border-[#0b3024] p-6 text-center shadow-[0_6px_0_#012d1d] ${p.rank===1?"order-first bg-[#0b3024] text-white md:order-none md:-translate-y-3":"bg-[#fffaf0]"}`}><div className={`mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full text-3xl ${p.tone} ${p.rank===1?"text-[#0b3024]":""}`}>{p.rank===1?"🦊":p.rank===2?"🐸":"🐱"}</div><p className="text-xs font-extrabold uppercase tracking-widest opacity-70">#{p.rank} · {p.rank===1?"Grand Storyteller":p.rank===2?"Runner-up":"Sleuth"}</p><h2 className="mt-2 font-display text-2xl font-bold">{p.name}</h2><p className="mt-1 text-sm opacity-75">{p.title} · {p.wins} wins</p><p className="mt-4 font-display text-3xl font-bold">{p.points}</p><p className="text-xs opacity-70">points · {p.accuracy} accuracy</p></article>)}</section>
    <section className="mt-8 overflow-hidden rounded-2xl border border-[#c1c8c2] bg-[#fffaf0]"><header className="border-b border-[#c1c8c2] px-5 py-4"><h2 className="font-display text-2xl font-bold">Club Standings</h2><p className="text-xs text-[#64776b]">Illustrative rows from the supplied Stitch export; not live account rankings.</p></header>{[["#4","MossBear","Cozy Illustrator","29 games","85% acc","9,820 pts"],["#5","BarnOwl","Night Sketcher","24 games","82% acc","8,640 pts"],["#6","PineHopper","Speed Guesser","19 games","79% acc","7,310 pts"]].map(row=><div key={row[1]} className="grid grid-cols-[2rem_1fr_auto] items-center gap-3 border-b border-[#e6e0d4] px-5 py-4 last:border-0 sm:grid-cols-[2rem_1.5fr_1fr_1fr_auto]"><b>{row[0]}</b><b>{row[1]}<small className="block font-normal text-[#64776b]">{row[2]}</small></b><span className="hidden text-sm sm:block">{row[3]}</span><span className="hidden text-sm sm:block">{row[4]}</span><b>{row[5]}</b></div>)}</section>
  </div>;
}

export function PlayerProfileScreen() {
  const stats = [["Games played","46","28 as Drawer · 18 as Guesser"],["Stories solved","39","85% team solve rate"],["Avg accuracy","94%","Top 3% this season"],["Best streak","7","Consecutive round wins"]];
  return <div className={shell}>
    <PhaserSceneBanner variant="profile" title="Your Story So Far" subtitle="Your games, your badges, your sketchbook memories." detail="PLAYER PROFILE · WOODLAND STUDIO" />
    <header className="mb-8 flex items-center justify-between"><button onClick={() => navigateTo("/")} className="font-display text-xl font-bold">✦ StoryFrames</button><nav className="flex gap-2 text-sm font-bold"><button onClick={() => navigateTo("/") } className="rounded-full px-4 py-2 hover:bg-white/60">Play</button><button onClick={() => navigateTo("/leaderboard")} className="rounded-full px-4 py-2 hover:bg-white/60">Leaderboard</button><span className="rounded-full bg-[#0b3024] px-4 py-2 text-white">Profile</span></nav></header>
    <section className="flex flex-col items-center gap-6 rounded-3xl border-2 border-[#0b3024] bg-[#0b3024] p-7 text-center text-white shadow-[0_7px_0_#012d1d] sm:flex-row sm:text-left"><div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-full border-4 border-[#ffd166] bg-[#d8f3dc] text-6xl">🦊</div><div className="flex-1"><p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#ffd166]">Woodland Studio · Member since 2025</p><h1 className="mt-2 font-display text-4xl font-bold">ForestFox</h1><p className="mt-1 text-[#b9d4c4]">Master Sketcher · @forestfox</p><p className="mt-2 text-sm text-[#b9d4c4]">Favorite pack: Comedy</p></div><button className="rounded-xl border-2 border-[#ffd166] bg-[#ffd166] px-5 py-3 font-bold text-[#173d2c]">Edit profile</button></section>
    <section className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">{stats.map(s=><article key={s[0]} className="rounded-2xl border border-[#c1c8c2] bg-[#fffaf0] p-5"><p className="text-xs font-bold uppercase tracking-wider text-[#64776b]">{s[0]}</p><p className="mt-2 font-display text-4xl font-bold">{s[1]}</p><p className="mt-1 text-xs text-[#64776b]">{s[2]}</p></article>)}</section>
    <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]"><section className="rounded-2xl border border-[#c1c8c2] bg-[#fffaf0] p-6"><h2 className="font-display text-2xl font-bold">Saved Sketchbook Frames</h2><p className="mb-4 text-xs text-[#64776b]">Example cards shown in the supplied Stitch profile design.</p>{[["A cat chef flips pancakes onto the floor.","92% guessed · 12 reactions","🍳"],["A raccoon astronaut eyes a cheese moon.","89% guessed · 9 reactions","🚀"]].map(x=><article key={x[0]} className="mb-3 flex items-center gap-4 rounded-xl bg-[#f2eee4] p-4"><span className="text-4xl">{x[2]}</span><div><b>{x[0]}</b><p className="text-xs text-[#64776b]">{x[1]}</p></div></article>)}</section><section className="rounded-2xl border border-[#c1c8c2] bg-[#fffaf0] p-6"><h2 className="font-display text-2xl font-bold">Party Badges</h2><p className="mb-4 text-xs text-[#64776b]">4 / 8 unlocked · sample profile state</p>{[["⚡","Speed Sketcher","Finished under 30s"],["🧠","Mind Reader","95%+ story match"],["🎉","Party Host","Hosted 10+ rooms"],["🎨","Full Palette","Used all 4 inks"]].map(x=><div key={x[1]} className="flex items-center gap-3 border-b border-[#e6e0d4] py-3 last:border-0"><span className="text-2xl">{x[0]}</span><div><b>{x[1]}</b><p className="text-xs text-[#64776b]">{x[2]}</p></div></div>)}</section></div>
  </div>;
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
  return <div className={shell}>
    <header className="mb-8 flex items-center justify-between"><button onClick={() => navigateTo("/")} className="font-display text-xl font-bold">✦ StoryFrames</button><nav className="flex gap-2 text-sm font-bold"><button onClick={() => navigateTo("/")} className="rounded-full px-4 py-2">Play</button><button onClick={() => navigateTo("/leaderboard")} className="rounded-full px-4 py-2">Leaderboard</button></nav></header>
    <PhaserSceneBanner variant="gallery" title="Story Gallery" subtitle="Completed comic strips from the woodland sketchbook." detail="A LITTLE COLLECTION OF BIG IMAGINATIONS" />
    <div className="mt-6 flex flex-wrap gap-2">{["All Stories","Comedy","Sci-Fi","Cozy"].map(item=><button key={item} onClick={()=>setFilter(item)} className={`rounded-full border-2 px-4 py-2 text-sm font-bold ${filter===item?"border-[#0b3024] bg-[#0b3024] text-white":"border-[#c1c8c2] bg-[#fffaf0] text-[#173d2c]"}`}>{item}</button>)}</div>
    <div className="mt-5 grid gap-5 md:grid-cols-2">{visible.map(story=><article key={story.code} className="overflow-hidden rounded-3xl border-2 border-[#173d2c] bg-[#fffaf0] shadow-[0_5px_0_#173d2c]"><div className="flex min-h-44 items-center justify-center bg-[#e6efdf] text-7xl">{story.emoji}</div><div className="p-5"><div className="flex items-center justify-between gap-3"><span className="rounded-full bg-[#fff1d6] px-3 py-1 text-xs font-extrabold text-[#4f0e00]">{story.type}</span><span className="font-mono text-sm font-bold text-[#006c48]">{story.score} Match</span></div><p className="mt-3 font-display text-xl font-bold">{story.sentence}</p><div className="mt-4 flex items-center justify-between border-t border-[#e6e0d4] pt-3 text-xs text-[#64776b]"><span>Room {story.code}</span><span>✏️ {story.drawer} · 💡 {story.guesser}</span></div></div></article>)}</div>
    <p className="mt-5 text-xs text-[#64776b]">These are illustrative gallery entries from the supplied Stitch design. Live saved-story browsing needs a backend gallery endpoint.</p>
  </div>;
}
