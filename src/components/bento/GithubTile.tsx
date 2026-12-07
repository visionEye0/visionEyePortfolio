"use client";

import { useState } from "react";
import { profile } from "@/lib/content";
import type { Calendar, PullRequest } from "@/lib/github";
import { Tile } from "./Tile";

const LEVEL = ["bg-ink/[0.07]", "bg-signal/30", "bg-signal/55", "bg-signal/80", "bg-signal"];

export default function GithubTile({ calendar, prs }: { calendar: Calendar | null; prs: PullRequest[] }) {
  const weeks = calendar?.weeks.slice(-20) ?? [];
  const [hover, setHover] = useState<{ date: string; count: number } | null>(null);
  const latest = prs.slice(0, 3);
  const fmt = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

  return (
    <Tile className="col-span-12 flex flex-col lg:col-span-4" label="GitHub · live" index="06">
      {calendar ? (
        <>
          <p className="font-display text-5xl font-semibold tracking-tight">{calendar.total.toLocaleString("en-US")}</p>
          <p className="mt-1 h-5 text-sm text-muted" aria-live="polite">
            {hover ? `${hover.count} contribution${hover.count === 1 ? "" : "s"} on ${fmt(hover.date)}` : "contributions in the last 12 months"}
          </p>
          <div className="mt-4 flex gap-[3px]" onPointerLeave={() => setHover(null)} data-cursor="Hover a day">
            {weeks.map((w, i) => (
              <div key={i} className={`flex flex-1 flex-col gap-[3px] ${i === 0 ? "justify-end" : ""}`}>
                {w.map((d) => (
                  <span
                    key={d.date}
                    onPointerEnter={() => setHover(d)}
                    className={`aspect-square w-full rounded-[3px] transition-transform hover:scale-125 ${LEVEL[d.level]}`}
                  />
                ))}
              </div>
            ))}
          </div>
        </>
      ) : (
        <p className="text-muted">See my latest work on GitHub.</p>
      )}

      {latest.length > 0 && (
        <ul className="mt-5 space-y-2 border-t border-line pt-4">
          {latest.map((pr) => (
            <li key={pr.id} className="text-sm">
              <span className="flex items-center gap-2 font-mono text-[10px] text-muted uppercase">
                <span className={pr.state === "merged" ? "text-signal" : "text-emerald-700"}>● {pr.state}</span>
                {pr.repo} · {fmt(pr.date)}
              </span>
              {pr.url ? (
                <a href={pr.url} target="_blank" rel="noreferrer" className="line-clamp-1 hover:underline">
                  {pr.title}
                </a>
              ) : (
                <span className="line-clamp-1">{pr.title}</span>
              )}
            </li>
          ))}
        </ul>
      )}
      <a href={profile.github} target="_blank" rel="noreferrer" className="mt-auto pt-5 text-sm font-medium underline decoration-line underline-offset-4 hover:decoration-signal">
        github.com/{profile.githubUser} ↗
      </a>
    </Tile>
  );
}
