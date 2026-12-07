"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { Project, Stop } from "@/lib/content";
import { STACK_GROUPS, TECH, type TechId } from "@/lib/tech";
import { TechGlyph } from "./TechIcon";

export default function StackExplorer({ stops, projects }: { stops: Stop[]; projects: Project[] }) {
  const [selected, setSelected] = useState<TechId>("react");
  const tech = TECH[selected];
  // React Native counts as React experience too
  const matches = (ids: TechId[]) => ids.includes(selected) || (selected === "react" && ids.includes("reactNative"));
  const usedAt = stops.filter((s) => matches(s.tech));
  const builtWith = projects.filter((p) => matches(p.tech));
  const total = STACK_GROUPS.reduce((n, g) => n + g.ids.length, 0);

  return (
    <section id="stack" className="border-t border-line bg-card px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <p className="font-mono text-xs tracking-[0.2em] text-muted uppercase">
          <span className="text-signal">03</span> · Stack
        </p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">Pick a tool, see where I used it</h2>
          <p className="max-w-sm text-muted">
            {total} technologies across {stops.length - 1} companies and {projects.length} products.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_22rem]">
          <div className="space-y-6">
            {STACK_GROUPS.map((g) => (
              <div key={g.group} className="grid gap-3 sm:grid-cols-[7rem_1fr] sm:items-start">
                <p className="pt-3 font-mono text-[11px] tracking-widest text-muted uppercase">{g.group}</p>
                <div className="flex flex-wrap gap-2">
                  {g.ids.map((id) => {
                    const on = id === selected;
                    return (
                      <button
                        key={id}
                        onClick={() => setSelected(id)}
                        aria-pressed={on}
                        className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm transition-all ${
                          on ? "border-ink bg-ink text-white shadow-lg" : "border-line bg-canvas/60 hover:-translate-y-0.5 hover:border-ink/30 hover:bg-card"
                        }`}
                      >
                        <span className={`flex h-6 w-6 items-center justify-center rounded-md ${on ? "bg-white" : ""}`}>
                          <TechGlyph id={id} size={16} />
                        </span>
                        {TECH[id].name}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="lg:sticky lg:top-24 lg:self-start">
            <AnimatePresence mode="wait">
              <motion.div
                key={selected}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="grid-paper rounded-3xl border border-line p-6"
                aria-live="polite"
              >
                <div className="flex items-center gap-4">
                  <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-line bg-card shadow-sm">
                    <TechGlyph id={selected} size={32} />
                  </span>
                  <div>
                    <p className="font-display text-2xl font-semibold tracking-tight">{tech.name}</p>
                    <p className="font-mono text-[11px] tracking-widest text-muted uppercase">{tech.group}</p>
                  </div>
                </div>

                {usedAt.length > 0 && (
                  <>
                    <p className="mt-6 font-mono text-[11px] tracking-widest text-muted uppercase">Used at</p>
                    <ul className="mt-2 space-y-2">
                      {usedAt.map((s) => (
                        <li key={s.id} className="flex items-center gap-3 rounded-xl border border-line bg-card px-3 py-2.5">
                          <span className="h-8 w-1.5 rounded-full" style={{ background: s.color }} />
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold">{s.company}</span>
                            <span className="block truncate text-xs text-muted">
                              {s.role} · {s.start} – {s.end}
                            </span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}

                {builtWith.length > 0 && (
                  <>
                    <p className="mt-6 font-mono text-[11px] tracking-widest text-muted uppercase">Shipped with it</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {builtWith.map((p) => (
                        <a
                          key={p.id}
                          href={p.links[0].href}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-3 py-1.5 text-sm font-medium hover:border-ink"
                        >
                          <span className="h-2 w-2 rounded-full" style={{ background: p.accent }} />
                          {p.name} ↗
                        </a>
                      ))}
                    </div>
                  </>
                )}

                {usedAt.length === 0 && builtWith.length === 0 && (
                  <p className="mt-6 text-sm leading-relaxed text-muted">
                    Part of my day-to-day toolkit. It&apos;s on my résumé rather than tied to one role here — happy to talk through how I&apos;ve used it.
                  </p>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
