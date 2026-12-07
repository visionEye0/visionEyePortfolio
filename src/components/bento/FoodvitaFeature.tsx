"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Project } from "@/lib/content";
import { TechTile } from "../TechIcon";
import Bonbon, { type Mood } from "./Bonbon";
import { Tile } from "./Tile";

const SNACKS = [
  { id: "carrot", emoji: "🥕", name: "Carrot", kcal: 25 },
  { id: "berry", emoji: "🍓", name: "Strawberry", kcal: 4 },
  { id: "peanut", emoji: "🥜", name: "Peanut", kcal: 6 },
] as const;
type Snack = (typeof SNACKS)[number];

const MOODS: Mood[] = ["idle", "excited", "sleeping", "sad"];

const LINES: Record<Mood, string> = {
  idle: "Hi, I'm Bonbon. Got a snack?",
  excited: "Yum!",
  sleeping: "zzz…",
  sad: "You skipped your water goal…",
};

const NAP_AFTER_MS = 15_000;

export default function FoodvitaFeature({ p, prs, onOpen }: { p: Project; prs: string; onOpen: () => void }) {
  const [mood, setMood] = useState<Mood>("idle");
  const [line, setLine] = useState(LINES.idle);
  const [eaten, setEaten] = useState<Record<string, number>>({});
  const [hovering, setHovering] = useState(false);
  const hamster = useRef<HTMLDivElement>(null);
  const back = useRef<ReturnType<typeof setTimeout>>(undefined);
  const nap = useRef<ReturnType<typeof setTimeout>>(undefined);

  const set = useCallback((m: Mood, text = LINES[m], revert = 0) => {
    clearTimeout(back.current);
    clearTimeout(nap.current);
    setMood(m);
    setLine(text);
    if (revert) back.current = setTimeout(() => set("idle"), revert);
    else if (m === "idle") nap.current = setTimeout(() => set("sleeping"), NAP_AFTER_MS);
  }, []);

  useEffect(() => {
    nap.current = setTimeout(() => set("sleeping"), NAP_AFTER_MS);
    return () => {
      clearTimeout(back.current);
      clearTimeout(nap.current);
    };
  }, [set]);

  const feed = (s: Snack) => {
    set("excited", `Yum! ${s.name} logged: ${s.kcal} kcal.`, 3800);
    setEaten((e) => ({ ...e, [s.id]: (e[s.id] ?? 0) + 1 }));
  };

  const over = (pt: { x: number; y: number }) => {
    const r = hamster.current?.getBoundingClientRect();
    if (!r) return false;
    const x = pt.x - window.scrollX;
    const y = pt.y - window.scrollY;
    return x > r.left && x < r.right && y > r.top + r.height * 0.15 && y < r.bottom;
  };

  const poke = () => {
    if (mood === "sleeping") set("idle", "Huh? I'm up, I'm up.");
    else if (mood === "idle") set("excited", "Hehe, that tickles.", 2600);
  };

  return (
    <Tile id="work" className="col-span-12 scroll-mt-24" label="Featured project" index="04">
      <div className="grid gap-8 lg:grid-cols-[0.95fr_1.15fr] lg:gap-10">
        {/* the pitch */}
        <div className="flex flex-col">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/foodvita-mark.svg" alt="" width={44} height={44} className="h-11 w-11 rounded-xl" />
            <p className="font-mono text-[11px] tracking-wider text-muted uppercase">
              {p.tagline} · {p.year}
            </p>
          </div>
          <h2 className="mt-4 font-display text-6xl leading-[0.9] font-bold tracking-[-0.045em] sm:text-7xl">{p.name}</h2>
          <p className="mt-4 text-lg leading-relaxed text-muted">{p.summary}</p>
          {p.role && (
            <p className="mt-4 flex w-fit gap-2 rounded-xl bg-[#84CC16]/15 px-3 py-2 text-sm font-medium text-[#3f6212]">
              <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#65A30D]" />
              {p.role}
            </p>
          )}

          <dl className="mt-6 grid grid-cols-3 gap-2 border-y border-line py-5">
            {[
              { v: prs, l: "PRs merged" },
              { v: "3", l: "codebases: app, API, site" },
              { v: "Offline", l: "first, syncs later" },
            ].map((s) => (
              <div key={s.l}>
                <dt className="sr-only">{s.l}</dt>
                <dd className="font-display text-3xl font-semibold tracking-tight">{s.v}</dd>
                <dd className="mt-1 text-[13px] leading-snug text-muted">{s.l}</dd>
              </div>
            ))}
          </dl>

          <ul className="mt-5 space-y-2 text-[15px]">
            {p.highlights.slice(0, 4).map((h) => (
              <li key={h} className="flex gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#84CC16]" />
                {h}
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-wrap gap-2">
            {p.tech.map((id) => (
              <TechTile key={id} id={id} size="sm" />
            ))}
          </div>

          <div className="mt-auto flex flex-wrap gap-2.5 pt-7">
            <a
              href={p.links[0].href}
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-ink px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#65A30D]"
            >
              Visit foodvita.app ↗
            </a>
            <button onClick={onOpen} className="group rounded-full border-2 border-line px-5 py-2.5 text-sm font-medium transition-colors hover:border-ink">
              View Details <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
            </button>
          </div>
        </div>

        {/* the stage */}
        <div className="flex flex-col">
          <div className="relative min-h-[470px] flex-1 overflow-hidden rounded-3xl border border-line bg-[radial-gradient(120%_90%_at_100%_100%,#d9f99d_0%,#f7fbe9_45%,#fbfbf8_100%)] sm:min-h-[500px]">
            <div className="grid-paper absolute inset-0 opacity-60" />

            {/* the site, tilted back a little */}
            <div className="absolute top-5 left-5 w-[86%] -rotate-[2deg] overflow-hidden rounded-xl border border-black/10 bg-white shadow-[0_24px_50px_-24px_rgba(0,0,0,0.45)] sm:top-7 sm:left-7 sm:w-[78%]">
              <div className="flex items-center gap-1.5 border-b border-line px-3 py-1.5">
                <span className="h-2 w-2 rounded-full bg-[#ff5f57]" />
                <span className="h-2 w-2 rounded-full bg-[#febc2e]" />
                <span className="h-2 w-2 rounded-full bg-[#28c840]" />
                <span className="mx-auto font-mono text-[10px] text-muted">foodvita.app</span>
              </div>
              <div className="relative aspect-[16/10]">
                <Image src={p.image} alt="FoodVita website" fill sizes="(min-width: 1024px) 520px, 90vw" className="object-cover object-top" />
              </div>
            </div>

            {/* snack tray */}
            <div className="absolute bottom-5 left-5 z-20 sm:bottom-7 sm:left-7">
              <p className="mb-2 font-mono text-[10px] tracking-[0.18em] text-ink/60 uppercase">Drag a snack to him</p>
              <div className="flex gap-2">
                {SNACKS.map((s) => (
                  <SnackChip key={`${s.id}-${eaten[s.id] ?? 0}`} s={s} over={over} onHover={setHovering} onFeed={() => feed(s)} />
                ))}
              </div>
            </div>

            {/* Bonbon */}
            <div className="absolute right-0 bottom-0 z-10 w-[50%] max-w-[300px] sm:w-[46%]">
              <AnimatePresence mode="wait">
                <motion.p
                  key={hovering ? "ooh" : line}
                  initial={{ opacity: 0, y: 8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18 }}
                  aria-live="polite"
                  className="absolute -top-8 right-[48%] w-max max-w-[230px] rounded-2xl rounded-br-sm border border-line bg-white px-3.5 py-2 text-[13px] font-medium shadow-[0_10px_24px_-12px_rgba(0,0,0,0.3)]"
                >
                  {hovering ? "Ooh, is that for me?" : line}
                </motion.p>
              </AnimatePresence>
              <motion.div
                ref={hamster}
                onClick={poke}
                data-cursor={mood === "sleeping" ? "Wake him" : "Poke"}
                animate={hovering ? { scale: 1.06, y: -6 } : { scale: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 320, damping: 18 }}
                className="aspect-square cursor-pointer"
                role="img"
                aria-label={`Bonbon, FoodVita's hamster mascot, feeling ${mood}`}
              >
                <Bonbon mood={mood} className="h-full w-full" />
              </motion.div>
            </div>
          </div>

          {/* the state machine, out in the open */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line px-4 py-3">
            <p className="font-mono text-xs text-muted">
              bonbon.mood = <span className="text-[#4d7c0f]">&quot;{mood}&quot;</span>
            </p>
            <div className="flex gap-1 rounded-full bg-canvas p-1" role="radiogroup" aria-label="Bonbon's mood">
              {MOODS.map((m) => (
                <button
                  key={m}
                  role="radio"
                  aria-checked={mood === m}
                  onClick={() => set(m)}
                  className={`relative rounded-full px-3 py-1.5 font-mono text-[11px] capitalize transition-colors ${mood === m ? "text-white" : "text-muted hover:text-ink"}`}
                >
                  {mood === m && <motion.span layoutId="mood-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
                  <span className="relative">{m}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Tile>
  );
}

function SnackChip({
  s,
  over,
  onHover,
  onFeed,
}: {
  s: Snack;
  over: (pt: { x: number; y: number }) => boolean;
  onHover: (v: boolean) => void;
  onFeed: () => void;
}) {
  const dragged = useRef(false);
  return (
    <motion.button
      drag
      dragSnapToOrigin
      dragElastic={1}
      dragMomentum={false}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 400, damping: 20, delay: 0.25 }}
      whileHover={{ y: -3, rotate: -6 }}
      whileDrag={{ scale: 1.25, rotate: 10, zIndex: 50, cursor: "grabbing" }}
      onDragStart={() => (dragged.current = true)}
      onDrag={(_, info) => onHover(over(info.point))}
      onDragEnd={(_, info) => {
        onHover(false);
        if (over(info.point)) onFeed();
        setTimeout(() => (dragged.current = false), 0);
      }}
      onClick={() => {
        if (!dragged.current) onFeed();
      }}
      data-cursor={`Feed ${s.name.toLowerCase()}`}
      aria-label={`Feed Bonbon a ${s.name.toLowerCase()}`}
      className="flex h-12 w-12 cursor-grab touch-none items-center justify-center rounded-2xl border border-line bg-white text-2xl shadow-[0_8px_18px_-10px_rgba(0,0,0,0.35)]"
    >
      {s.emoji}
    </motion.button>
  );
}
