"use client";

import { useEffect, useState } from "react";

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/·-";

/** Text that rattles through random characters before settling, like a split-flap display. */
function Flap({ text, delay = 0 }: { text: string; delay?: number }) {
  const [shown, setShown] = useState(text);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let timer: ReturnType<typeof setInterval>;
    const start = setTimeout(() => {
      timer = setInterval(() => {
        frame++;
        setShown(
          text
            .split("")
            .map((c, i) => (c === " " || frame > 6 + i * 1.4 ? c : CHARS[Math.floor(Math.random() * CHARS.length)]))
            .join(""),
        );
        if (frame > 8 + text.length * 1.4) clearInterval(timer);
      }, 40);
    }, delay);
    return () => {
      clearTimeout(start);
      clearInterval(timer);
    };
  }, [text, delay]);

  return <span className="whitespace-pre">{shown}</span>;
}

export type BoardRow = {
  time: string;
  dest: string;
  via: string;
  status: string;
  color: string;
  live?: boolean;
  href: string;
};

export default function DepartureBoard({ rows }: { rows: BoardRow[] }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-black/80 bg-board text-[#f5f1e6] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.45)]">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-3 font-mono text-[10px] tracking-[0.2em] text-white/50 uppercase">
        <span>Departures · Career line</span>
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Live
        </span>
      </div>
      <div className="grid grid-cols-[3.2rem_1fr_auto] gap-x-4 px-5 pt-3 pb-1 font-mono text-[10px] tracking-widest text-white/40 uppercase">
        <span>Time</span>
        <span>Destination</span>
        <span>Status</span>
      </div>
      <ul>
        {rows.map((r, i) => (
          <li key={r.dest}>
            <a
              href={r.href}
              className="group grid grid-cols-[3.2rem_1fr_auto] items-center gap-x-4 border-t border-white/[0.06] px-5 py-3 transition-colors hover:bg-white/[0.06]"
            >
              <span className="font-mono text-sm text-[#ffd166]">
                <Flap text={r.time} delay={200 + i * 180} />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-2 font-mono text-sm font-semibold tracking-wider uppercase">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ background: r.color }} />
                  <span className="truncate">
                    <Flap text={r.dest} delay={260 + i * 180} />
                  </span>
                </span>
                <span className="mt-0.5 block truncate pl-[18px] font-mono text-[11px] text-white/45 uppercase">{r.via}</span>
              </span>
              <span
                className={`rounded px-2 py-1 font-mono text-[10px] font-semibold tracking-wider uppercase ${
                  r.live ? "bg-emerald-400/15 text-emerald-300" : "text-white/50"
                }`}
              >
                {r.live && <span className="caret mr-1 inline-block h-1.5 w-1.5 rounded-full bg-emerald-300" />}
                {r.status}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
