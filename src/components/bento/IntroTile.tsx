"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { profile } from "@/lib/content";
import { Tile } from "./Tile";

const WORDS = ["products people use", "mobile apps", "FastAPI backends", "AI workflows", "secure systems", "fast frontends"];

export default function IntroTile({ stats }: { stats: { value: string; label: string }[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const bounds = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setI((x) => (x + 1) % WORDS.length), 2400);
    return () => clearInterval(t);
  }, [paused]);

  return (
    <Tile className="col-span-12 lg:col-span-8">
      <div ref={bounds} className="pointer-events-none absolute inset-3" aria-hidden />

      {/* a sticker you can peel off and toss around the card */}
      <motion.div
        drag
        dragConstraints={bounds}
        dragElastic={0.2}
        whileDrag={{ scale: 1.08, rotate: -8, cursor: "grabbing" }}
        whileHover={{ rotate: 6 }}
        data-cursor="Drag me"
        className="absolute top-6 right-6 z-10 hidden cursor-grab sm:block"
        style={{ rotate: 10 }}
      >
        <div className="flex h-24 w-24 flex-col items-center justify-center rounded-[26px] bg-signal text-white shadow-[0_12px_30px_-10px_rgba(242,96,12,0.7)] ring-4 ring-white">
          <span className="font-display text-3xl leading-none font-extrabold">PK</span>
          <span className="mt-1 font-mono text-[9px] tracking-widest uppercase opacity-80">since 2022</span>
        </div>
      </motion.div>

      <p className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600" />
        </span>
        Immediate joiner · open to full-stack roles
      </p>

      <h1 className="mt-6 font-display text-5xl leading-[0.95] font-bold tracking-[-0.04em] sm:text-7xl">
        Pranav Krishna
      </h1>
      <p className="mt-4 font-display text-2xl leading-tight font-medium tracking-tight text-ink/60 sm:text-[2.1rem]">
        I build{" "}
        <button
          onClick={() => {
            setPaused(true);
            setI((x) => (x + 1) % WORDS.length);
          }}
          data-cursor="Click for more"
          className="relative flex overflow-hidden text-ink sm:inline-flex sm:align-bottom"
          aria-label={`${WORDS[i]}. Show another`}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={WORDS[i]}
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "-100%", opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 26 }}
              className="inline-block whitespace-nowrap"
            >
              <span className="border-b-[3px] border-signal">{WORDS[i]}</span>
              <span className="text-signal">.</span>
            </motion.span>
          </AnimatePresence>
        </button>
      </p>
      <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-muted">
        Full-stack engineer with {profile.yearsExperience} years across e-commerce, publishing and food delivery. Before that I was a
        penetration tester, so I build things to survive real users and real attackers.
      </p>

      <div className="mt-7 flex flex-wrap gap-2.5">
        <a href={profile.resume} download data-cursor="PDF" className="rounded-full bg-ink px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-signal">
          Download résumé
        </a>
        <a href={`mailto:${profile.email}`} className="rounded-full border border-ink/15 px-5 py-3 text-sm font-medium transition-colors hover:border-ink">
          Email me
        </a>
        <a href={profile.github} target="_blank" rel="noreferrer" className="rounded-full border border-ink/15 px-5 py-3 text-sm font-medium transition-colors hover:border-ink">
          GitHub ↗
        </a>
        <a href={profile.linkedin} target="_blank" rel="noreferrer" className="rounded-full border border-ink/15 px-5 py-3 text-sm font-medium transition-colors hover:border-ink">
          LinkedIn ↗
        </a>
      </div>

      <dl className="mt-8 grid grid-cols-3 gap-2 border-t border-line pt-6">
        {stats.map((s) => (
          <div key={s.label}>
            <dt className="sr-only">{s.label}</dt>
            <dd className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">{s.value}</dd>
            <dd className="mt-1 text-xs text-muted sm:text-sm">{s.label}</dd>
          </div>
        ))}
      </dl>
    </Tile>
  );
}
