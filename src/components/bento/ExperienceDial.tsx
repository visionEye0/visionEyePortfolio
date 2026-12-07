"use client";

import { animate, AnimatePresence, motion, useMotionValue, useTransform } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { stops } from "@/lib/content";
import { TechTile } from "../TechIcon";
import { Tile } from "./Tile";

/** Drag the knob along the line (or use the arrow keys) to travel through each role. */
export default function ExperienceDial() {
  const jobs = stops.filter((s) => s.start);
  const edu = stops.find((s) => !s.start);
  const n = jobs.length;
  const track = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  const [active, setActive] = useState(n - 1);
  const x = useMotionValue(0);
  const fill = useTransform(x, (v) => Math.max(v, 0));
  const s = jobs[active];

  const posOf = useCallback((i: number) => (w * i) / (n - 1), [w, n]);

  const goTo = useCallback(
    (i: number) => {
      const c = Math.min(Math.max(i, 0), n - 1);
      setActive(c);
      animate(x, posOf(c), { type: "spring", stiffness: 380, damping: 32 });
    },
    [n, posOf, x],
  );

  useEffect(() => {
    const measure = () => setW(track.current?.offsetWidth ?? 0);
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);
  useEffect(() => {
    x.set(posOf(active));
    // re-seat the knob when the track resizes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w]);

  return (
    <Tile id="experience" className="col-span-12 flex flex-col lg:col-span-7" label="Experience · drag the knob" index="03" cursor="Drag the knob">
      {/* the dial */}
      <div className="px-3.5 pt-8 pb-2">
        <div ref={track} className="relative h-2">
          <div className="absolute inset-0 rounded-full bg-line" />
          <motion.div className="absolute inset-y-0 left-0 rounded-full" style={{ width: fill, background: s.color, transition: "background .3s" }} />
          {jobs.map((j, i) => (
            <button
              key={j.id}
              onClick={() => goTo(i)}
              className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${(i / (n - 1)) * 100}%` }}
              aria-label={`${j.company}, ${j.start} to ${j.end}`}
            >
              <span className="block h-4 w-4 rounded-full border-[3px] bg-card" style={{ borderColor: i <= active ? j.color : "#d4d4ce" }} />
              <span
                className={`absolute -top-7 left-1/2 -translate-x-1/2 font-mono text-[11px] whitespace-nowrap ${i === active ? "font-semibold text-ink" : "text-muted"}`}
              >
                {j.current ? "Now" : j.start.slice(-4)}
              </span>
            </button>
          ))}
          <motion.div
            role="slider"
            tabIndex={0}
            aria-label="Choose a role"
            aria-valuemin={0}
            aria-valuemax={n - 1}
            aria-valuenow={active}
            aria-valuetext={`${s.company}, ${s.role}`}
            drag="x"
            dragConstraints={{ left: 0, right: w }}
            dragElastic={0.05}
            dragMomentum={false}
            onDrag={() => {
              const i = Math.round((x.get() / Math.max(w, 1)) * (n - 1));
              if (i !== active) setActive(Math.min(Math.max(i, 0), n - 1));
            }}
            onDragEnd={() => goTo(Math.round((x.get() / Math.max(w, 1)) * (n - 1)))}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowUp") goTo(active + 1);
              if (e.key === "ArrowLeft" || e.key === "ArrowDown") goTo(active - 1);
            }}
            whileTap={{ scale: 1.15 }}
            style={{ x }}
            className="absolute top-1/2 -left-3.5 -mt-3.5 flex h-7 w-7 cursor-grab touch-none items-center justify-center rounded-full bg-ink shadow-lg active:cursor-grabbing"
          >
            <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />
          </motion.div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={s.id}
          initial={{ opacity: 0, x: 14 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -14 }}
          transition={{ duration: 0.2 }}
          className="mt-8 mb-6"
        >
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] tracking-wider text-muted uppercase">
            <span className="rounded-full px-2 py-0.5 text-white" style={{ background: s.color }}>
              {s.start} – {s.end}
            </span>
            {s.city}
            {s.current && <span className="text-emerald-700">● current</span>}
          </div>
          <h3 className="mt-3 font-display text-3xl leading-tight font-semibold tracking-tight">{s.role}</h3>
          <p className="mt-1 text-muted">
            <span className="font-semibold text-ink">{s.company}</span> · {s.kind}
          </p>
          <ul className="mt-4 space-y-2">
            {s.highlights.map((h) => (
              <li key={h} className="flex gap-2.5 text-[15px] leading-snug text-ink/80">
                <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: s.color }} />
                {h}
              </li>
            ))}
          </ul>
          <div className="mt-5 border-t border-line pt-4">
            <p className="text-sm font-medium text-muted">Technologies</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {s.tech.map((id) => (
                <TechTile key={id} id={id} size="sm" />
              ))}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {edu && (
        <p className="mt-auto flex items-center gap-2 border-t border-dashed border-line pt-4 font-mono text-[11px] tracking-wider text-muted uppercase">
          <span className="h-2 w-2 rounded-full" style={{ background: edu.color }} />
          Before that · BCA, {edu.company} · {edu.end}
        </p>
      )}
    </Tile>
  );
}
