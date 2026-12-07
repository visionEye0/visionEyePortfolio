"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Tile } from "./Tile";

const LINES = [
  { code: 'const q = params.get("q");', bug: false, why: "Reading the query is fine on its own." },
  { code: "title.textContent = q;", bug: false, why: "textContent never parses HTML, so this is safe." },
  { code: "results.innerHTML = `<p>${q}</p>`;", bug: true, why: "" },
  { code: "input.value = q;", bug: false, why: "Setting .value doesn't render markup either." },
];

/** A tiny security puzzle: click the line that lets an attacker run script. */
export default function BugHunt() {
  const [picked, setPicked] = useState<number | null>(null);
  const [shake, setShake] = useState(0);
  const solved = picked !== null && LINES[picked].bug;

  return (
    <Tile className="col-span-12 flex flex-col md:col-span-6 lg:col-span-4" label="Spot the XSS" index="05" dark cursor="Pick a line">
      <p className="text-[15px] leading-relaxed text-white/70">One of these lines lets an attacker run their own script. Which one?</p>

      <motion.ol
        key={shake}
        animate={shake ? { x: [0, -8, 8, -5, 5, 0] } : undefined}
        transition={{ duration: 0.35 }}
        className="mt-4 overflow-hidden rounded-2xl border border-white/10 bg-black/40 font-mono text-[12.5px]"
      >
        {LINES.map((l, i) => {
          const state = picked === i ? (l.bug ? "hit" : "miss") : solved && l.bug ? "hit" : null;
          return (
            <li key={i}>
              <button
                onClick={() => {
                  setPicked(i);
                  if (!l.bug) setShake((s) => s + 1);
                }}
                disabled={solved}
                className={`flex w-full gap-3 px-3 py-2.5 text-left transition-colors ${
                  state === "hit" ? "bg-emerald-400/15 text-emerald-200" : state === "miss" ? "bg-rose-500/15 text-rose-200" : "text-white/80 hover:bg-white/[0.06]"
                }`}
              >
                <span className="w-3 shrink-0 text-white/30">{i + 1}</span>
                <span className="break-all">{l.code}</span>
              </button>
            </li>
          );
        })}
      </motion.ol>

      <div className="mt-4 min-h-[5.5rem]">
        <AnimatePresence mode="wait">
          {picked === null ? (
            <motion.p key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-sm text-white/40">
              Hint: think about which property parses HTML.
            </motion.p>
          ) : solved ? (
            <motion.div key="yes" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <p className="font-semibold text-emerald-300">✓ Line 3. innerHTML renders whatever the user typed.</p>
              <p className="mt-1 text-sm leading-relaxed text-white/65">
                I&apos;ve found the real thing: a stored XSS in DCKAP&apos;s flagship product that allowed admin session hijacking. It got me
                promoted to penetration tester.
              </p>
              <button onClick={() => setPicked(null)} className="mt-2 font-mono text-[11px] text-white/40 underline underline-offset-4 hover:text-white">
                reset
              </button>
            </motion.div>
          ) : (
            <motion.p key={`no-${picked}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-sm text-rose-200">
              Not that one. {LINES[picked].why} Try again.
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </Tile>
  );
}
