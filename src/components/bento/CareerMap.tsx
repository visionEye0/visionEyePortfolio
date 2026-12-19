"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { stops } from "@/lib/content";
import { Tile } from "./Tile";

// hand-placed, not to scale: the south is crowded, Assam is far away
const POS: Record<string, readonly [number, number]> = {
  bca: [112, 168],
  dckap: [190, 196],
  jardyan: [250, 62],
  potafo: [62, 214],
  actionlabs: [136, 232],
};

function arc(a: readonly [number, number], b: readonly [number, number]) {
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const bend = 0.28;
  return `Q ${mx - dy * bend} ${my + dx * bend} ${b[0]} ${b[1]}`;
}

function useLocalTime() {
  const [t, setT] = useState<string | null>(null);
  useEffect(() => {
    const fmt = () =>
      setT(new Date().toLocaleTimeString("en-US", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit" }));
    fmt();
    const id = setInterval(fmt, 15000);
    return () => clearInterval(id);
  }, []);
  return t;
}

export default function CareerMap() {
  const pts = stops.map((s) => ({ s, p: POS[s.id] }));
  const d = pts.reduce((acc, { p }, i) => (i === 0 ? `M ${p[0]} ${p[1]}` : `${acc} ${arc(pts[i - 1].p, p)}`), "");
  const [active, setActive] = useState(stops.length - 1);
  const time = useLocalTime();
  const s = stops[active];

  return (
    <Tile className="col-span-12 flex flex-col md:col-span-6 lg:col-span-4" label="Route so far" index="01">
      <div className="grid-paper relative -mx-2 flex-1 overflow-hidden rounded-2xl border border-line">
        <svg viewBox="0 0 300 260" className="h-full min-h-[240px] w-full" role="img" aria-label="Map of the cities Pranav has worked in">
          <motion.path
            d={d}
            fill="none"
            stroke="#141414"
            strokeWidth={2}
            strokeDasharray="4 5"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 2.2, ease: "easeInOut" }}
          />
          {/* a little traveller that keeps doing the trip */}
          <circle r={4} fill="#f2600c">
            <animateMotion dur="7s" repeatCount="indefinite" path={d} rotate="auto" />
          </circle>

          {pts.map(({ s: st, p }, i) => {
            const on = i === active;
            return (
              <g
                key={st.id}
                transform={`translate(${p[0]} ${p[1]})`}
                className="cursor-pointer"
                onPointerEnter={() => setActive(i)}
                onClick={() => setActive(i)}
                role="button"
                tabIndex={0}
                aria-label={`${st.city}: ${st.company}`}
                onFocus={() => setActive(i)}
                data-cursor={st.city}
              >
                {st.current && <circle r={14} fill={st.color} opacity={0.25} className="animate-ping" style={{ transformBox: "fill-box", transformOrigin: "center" }} />}
                <circle r={on ? 9 : 6.5} fill="#fff" stroke={st.color} strokeWidth={on ? 4 : 3} style={{ transition: "r .2s" }} />
                <text
                  y={st.id === "jardyan" || st.id === "bca" ? -16 : 24}
                  x={0}
                  textAnchor="middle"
                  fontSize={10}
                  fontWeight={600}
                  fill={on ? "#141414" : "#6b6b66"}
                  fontFamily="var(--font-geist-mono), monospace"
                >
                  {st.city.split(",")[0]}
                </text>
              </g>
            );
          })}
        </svg>

        {time && (
          <p className="absolute top-3 left-3 rounded-full border border-line bg-card/90 px-2.5 py-1 font-mono text-[10px] text-muted backdrop-blur">
            Wayanad · {time} IST
          </p>
        )}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={s.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.16 }} className="mt-4 flex items-center gap-3">
          <span className="h-10 w-1.5 rounded-full" style={{ background: s.color }} />
          <div className="min-w-0">
            <p className="truncate font-semibold">
              {s.company} <span className="font-normal text-muted">· {s.city}</span>
            </p>
            <p className="truncate text-sm text-muted">
              {s.role} · {s.start ? `${s.start.slice(-4)}–${s.end === "Present" ? "now" : s.end.slice(-4)}` : s.end}
            </p>
          </div>
        </motion.div>
      </AnimatePresence>
    </Tile>
  );
}
