"use client";

import { motion, type MotionValue, useMotionValueEvent, useScroll, useSpring, useTransform, useVelocity } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { stops, type Stop } from "@/lib/content";
import { TechTile } from "../TechIcon";
import { Tile } from "./Tile";

const LINE_Y = 70; // px from the top of the track area to the rail
const DWELL = 0.24; // share of each stretch spent parked at a stop
const PIN_TOP = 88; // where the card pins, just under the header

function StopCard({ stop, active }: { stop: Stop; active: boolean }) {
  return (
    <article
      className={`rounded-3xl border bg-card p-6 transition-all duration-500 ${
        active ? "border-ink/15 opacity-100 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.35)]" : "border-line opacity-40"
      }`}
    >
      <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] tracking-wider text-muted uppercase">
        <span className="rounded-full px-2 py-0.5 text-white" style={{ background: stop.color }}>
          {stop.start ? `${stop.start} – ${stop.end}` : stop.end}
        </span>
        <span>{stop.city}</span>
        {stop.current && (
          <span className="flex items-center gap-1 text-emerald-700">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-600" /> current
          </span>
        )}
      </div>
      <h3 className="mt-4 font-display text-2xl leading-tight font-semibold tracking-tight">{stop.role}</h3>
      <p className="mt-1 text-[15px] text-muted">
        <span className="font-semibold text-ink">{stop.company}</span> · {stop.kind}
      </p>
      <ul className="mt-4 space-y-2">
        {stop.highlights.map((h) => (
          <li key={h} className="flex gap-2.5 text-sm leading-snug text-ink/80">
            <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: stop.color }} />
            {h}
          </li>
        ))}
      </ul>
      {stop.tech.length > 0 && (
        <div className="mt-5 border-t border-line pt-4">
          <p className="text-sm font-medium text-muted">Technologies</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {stop.tech.map((id) => (
              <TechTile key={id} id={id} size="sm" />
            ))}
          </div>
        </div>
      )}
    </article>
  );
}

/** A little metro car whose wheels really roll with the distance travelled. */
function Train({ color, wheelTurn }: { color: string; wheelTurn: MotionValue<number> }) {
  return (
    <motion.div className="relative" animate={{ color }} transition={{ duration: 0.4 }}>
      <svg width="104" height="46" viewBox="0 0 104 46" aria-hidden>
        <path d="M6 8a8 8 0 0 1 8-8h70c10 0 18 9 20 22v6a6 6 0 0 1-6 6H8a2 2 0 0 1-2-2Z" fill="currentColor" />
        <rect x="14" y="7" width="16" height="12" rx="3" fill="#fff" opacity="0.92" />
        <rect x="35" y="7" width="16" height="12" rx="3" fill="#fff" opacity="0.92" />
        <rect x="56" y="7" width="16" height="12" rx="3" fill="#fff" opacity="0.92" />
        <path d="M80 7h5c6 0 10 5 12 12H80Z" fill="#fff" opacity="0.92" />
        <text x="22" y="30" fontSize="8" fontFamily="ui-monospace, monospace" fontWeight="700" fill="#fff">
          PK-01
        </text>
      </svg>
      {[24, 78].map((cx) => (
        <motion.svg key={cx} width="14" height="14" viewBox="0 0 14 14" className="absolute" style={{ left: cx - 7, top: 32, rotate: wheelTurn }} aria-hidden>
          <circle cx="7" cy="7" r="6.5" fill="#141414" />
          <circle cx="7" cy="7" r="2" fill="#fff" />
          <path d="M7 1v12M1 7h12" stroke="#fff" strokeWidth="1" opacity="0.6" />
        </motion.svg>
      ))}
    </motion.div>
  );
}

/** Desktop: the card pins under the header and scrolling drives the train along the line. */
function Ride() {
  const n = stops.length;
  const wrap = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState({ gap: 640, trainX: 180, cardW: 500 });
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = card.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const w = e.contentRect.width;
      const gap = Math.round(Math.min(Math.max(w * 0.6, 500), 700));
      setGeo({ gap, trainX: w < 1000 ? 160 : 190, cardW: Math.min(gap - 56, 520) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({ target: wrap, offset: [`start ${PIN_TOP}px`, "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.35 });
  const travel = (n - 1) * geo.gap;
  // dwell at each stop so its card can be read, then ride briskly to the next
  const ride = useTransform(progress, (v) => {
    const s = Math.min(Math.max(v, 0), 1) * (n - 1);
    const i = Math.min(Math.floor(s), n - 2);
    const t = Math.min(Math.max((s - i - DWELL) / (1 - 2 * DWELL), 0), 1);
    return (i + t * t * (3 - 2 * t)) / (n - 1);
  });
  const x = useTransform(ride, (v) => -v * travel);
  const fill = useTransform(ride, (v) => geo.trainX + v * travel);
  const wheelTurn = useTransform(ride, (v) => ((v * travel) / (Math.PI * 13)) * 360);
  const speed = useVelocity(ride);
  const streaks = useTransform(speed, (v) => Math.min(Math.abs(v) * 1.6, 1));

  useMotionValueEvent(scrollYProgress, "change", (v) => setActive(Math.min(n - 1, Math.max(0, Math.round(v * (n - 1))))));

  const goTo = (i: number) => {
    const el = wrap.current;
    if (!el) return;
    const range = el.offsetHeight - (window.innerHeight - PIN_TOP);
    const top = el.getBoundingClientRect().top + window.scrollY - PIN_TOP + (i / (n - 1)) * range;
    window.scrollTo({ top, behavior: "smooth" });
  };

  // rail colour: each stretch takes the colour of the stop it leaves
  const css = [`${stops[0].color} 0px`, `${stops[0].color} ${geo.trainX}px`];
  stops.forEach((s, i) => {
    const a = geo.trainX + i * geo.gap;
    css.push(`${s.color} ${a}px`, `${s.color} ${a + geo.gap}px`);
  });
  const rail = `linear-gradient(to right, ${css.join(", ")})`;
  const trackWidth = geo.trainX + travel + 2400;
  const current = stops[active];

  return (
    <div ref={wrap} className="relative" style={{ height: `${(n - 1) * 85 + 100}vh` }}>
      <div
        ref={card}
        className="sticky flex flex-col overflow-hidden rounded-[28px] border border-line bg-card"
        style={{ top: PIN_TOP, height: `min(calc(100vh - ${PIN_TOP + 16}px), 760px)` }}
      >
        <div className="grid-paper pointer-events-none absolute inset-0 opacity-70" />

        <div className="relative flex items-end justify-between gap-6 px-7 pt-7">
          <div>
            <p className="flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] text-muted uppercase">
              <span className="text-signal">02</span> Experience
            </p>
            <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight xl:text-5xl">The career line</h2>
            <p className="mt-1.5 text-muted">Scroll to ride it, or jump to a stop.</p>
          </div>

          <nav aria-label="Career stops" className="rounded-2xl border border-line bg-card/90 px-4 py-3 backdrop-blur">
            <div className="flex items-center">
              {stops.map((s, i) => (
                <div key={s.id} className="flex items-center">
                  <button onClick={() => goTo(i)} className="group flex flex-col items-center gap-1.5 px-2" aria-current={i === active ? "step" : undefined}>
                    <span
                      className="h-3.5 w-3.5 rounded-full border-[3px] bg-card transition-transform group-hover:scale-125"
                      style={{ borderColor: i <= active ? s.color : "#d4d4ce", transform: i === active ? "scale(1.3)" : undefined }}
                    />
                    <span className={`font-mono text-[10px] tracking-wider uppercase ${i === active ? "text-ink" : "text-muted"}`}>
                      {s.id === "bca" ? "BCA" : s.company}
                    </span>
                  </button>
                  {i < n - 1 && <span className="mb-5 h-[3px] w-8 rounded-full" style={{ background: i < active ? s.color : "#e3e3dd" }} />}
                </div>
              ))}
            </div>
            <p className="mt-2 border-t border-line pt-2 text-center font-mono text-[11px] text-muted">
              Stop {active + 1} of {n} · <span className="text-ink">{current.company}</span>
              {active < n - 1 && (
                <>
                  {" "}
                  · next: <span className="text-ink">{stops[active + 1].company}</span>
                </>
              )}
            </p>
          </nav>
        </div>

        <div className="relative mt-6 flex-1">
          <motion.div className="absolute inset-y-0 left-0" style={{ x, width: trackWidth }}>
            <div className="absolute left-0 h-[6px] w-full rounded-full bg-[#dcdcd5]" style={{ top: LINE_Y }} />
            <motion.div className="absolute left-0 h-[6px] overflow-hidden rounded-full" style={{ top: LINE_Y, width: fill }}>
              <div className="h-full" style={{ width: geo.trainX + travel + geo.gap, background: rail }} />
            </motion.div>
            <div
              className="absolute left-0 -z-10 h-[14px] w-full opacity-40"
              style={{ top: LINE_Y - 4, backgroundImage: "repeating-linear-gradient(to right, #c9c9c2 0 2px, transparent 2px 22px)" }}
            />

            {stops.map((s, i) => {
              const left = geo.trainX + i * geo.gap;
              const on = i === active;
              return (
                <div key={s.id} className="absolute top-0" style={{ left }}>
                  <span
                    className={`absolute left-5 font-display text-6xl leading-none font-bold tracking-tighter whitespace-nowrap transition-colors duration-500 ${on ? "" : "text-ink/10"}`}
                    style={{ top: LINE_Y - 64, color: on ? s.color : undefined }}
                  >
                    {s.year}
                  </span>
                  <button
                    onClick={() => goTo(i)}
                    aria-label={`Go to ${s.company}`}
                    className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-[5px] bg-card transition-transform hover:scale-110"
                    style={{ top: LINE_Y + 3, width: 26, height: 26, borderColor: s.color }}
                  >
                    {on && <span className="absolute -inset-2 animate-ping rounded-full border-2" style={{ borderColor: s.color }} />}
                  </button>
                  <div className="absolute -ml-7" style={{ top: LINE_Y + 32, width: geo.cardW }}>
                    <StopCard stop={s} active={on} />
                  </div>
                </div>
              );
            })}

            {/* the end of the line is an invitation */}
            <div className="absolute" style={{ left: geo.trainX + travel + geo.gap * 0.55, top: LINE_Y - 14 }}>
              <a href="#contact" className="flex items-center gap-2 rounded-full border-2 border-dashed border-ink/25 bg-card px-4 py-2 font-mono text-xs font-semibold uppercase">
                Next stop: your team? →
              </a>
            </div>
          </motion.div>

          {/* the train stays put, the world moves */}
          <div className="pointer-events-none absolute z-10" style={{ left: geo.trainX - 112, top: LINE_Y - 38 }}>
            <motion.div className="absolute top-3 -left-10 flex flex-col gap-1.5" style={{ opacity: streaks }}>
              <span className="h-[2px] w-8 rounded bg-ink/40" />
              <span className="ml-3 h-[2px] w-6 rounded bg-ink/30" />
              <span className="h-[2px] w-9 rounded bg-ink/20" />
            </motion.div>
            <Train color={current.color} wheelTurn={wheelTurn} />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Phones and tablets: a vertical line that fills as you scroll. */
function Vertical() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  const clip = useTransform(fill, (v) => `inset(0 0 ${(1 - Math.min(Math.max(v, 0), 1)) * 100}% 0)`);

  return (
    <Tile label="Experience · the career line" index="02">
      <div ref={ref} className="relative pl-9">
        <div className="absolute top-2 bottom-2 left-[9px] w-[4px] rounded-full bg-[#dcdcd5]" />
        <motion.div
          className="absolute top-2 bottom-2 left-[9px] w-[4px] rounded-full"
          style={{ clipPath: clip, background: `linear-gradient(to bottom, ${stops.map((s) => s.color).join(", ")})` }}
        />
        <div className="space-y-8">
          {stops.map((s) => (
            <div key={s.id} className="relative">
              <span className="absolute top-6 -left-9 h-[22px] w-[22px] rounded-full border-[5px] bg-card" style={{ borderColor: s.color }} />
              <p className="mb-2 font-display text-3xl font-bold tracking-tighter" style={{ color: s.color }}>
                {s.year}
              </p>
              <StopCard stop={s} active />
            </div>
          ))}
        </div>
      </div>
    </Tile>
  );
}

export default function CareerLine() {
  return (
    <div id="experience" className="col-span-12 scroll-mt-24">
      <div className="hidden lg:block">
        <Ride />
      </div>
      <div className="lg:hidden">
        <Vertical />
      </div>
    </div>
  );
}
