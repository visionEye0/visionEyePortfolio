"use client";

import Image from "next/image";
import type { Project } from "@/lib/content";
import { TiltCard } from "../Projects";
import { TechTile } from "../TechIcon";

/** A project card that tilts under the pointer and opens the full case study. */
export default function ProjectTile({ p, big = false, onOpen, className = "" }: { p: Project; big?: boolean; onOpen: () => void; className?: string }) {
  return (
    <div className={className}>
      <TiltCard className="h-full">
        <article
          data-cursor="Open case study"
          onClick={onOpen}
          role="button"
          tabIndex={0}
          aria-label={`${p.name}: view details`}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onOpen();
            }
          }}
          className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-[28px] border border-line bg-card p-4 transition-shadow hover:shadow-[0_30px_60px_-30px_rgba(0,0,0,0.35)] sm:p-5"
        >
          <div className="grid-paper relative overflow-hidden rounded-2xl border border-line p-3 sm:p-4">
            <div className="absolute -right-10 -bottom-14 h-44 w-44 rounded-full opacity-40 blur-3xl" style={{ background: p.accent }} />
            <div className="relative overflow-hidden rounded-xl border border-black/10 bg-white shadow-[0_16px_36px_-18px_rgba(0,0,0,0.4)]">
              <div className="flex items-center gap-1.5 border-b border-line px-3 py-1.5">
                <span className="h-2 w-2 rounded-full bg-[#ff5f57]" />
                <span className="h-2 w-2 rounded-full bg-[#febc2e]" />
                <span className="h-2 w-2 rounded-full bg-[#28c840]" />
                <span className="mx-auto truncate font-mono text-[10px] text-muted">{p.links[0].href.replace(/^https:\/\/|\/$/g, "")}</span>
              </div>
              <div className="relative aspect-[16/10]">
                <Image
                  src={p.image}
                  alt={`${p.name} website`}
                  fill
                  sizes={big ? "(min-width: 1024px) 560px, 100vw" : "(min-width: 1024px) 380px, 100vw"}
                  className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.04]"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-1 flex-col px-1 pt-5 pb-1">
            <p className="flex items-center gap-2 font-mono text-[11px] tracking-wider text-muted uppercase">
              <span className="h-2 w-2 rounded-full" style={{ background: p.accent }} />
              {p.tagline} · {p.year}
            </p>
            <h3 className={`mt-2 font-display font-semibold tracking-tight ${big ? "text-4xl" : "text-2xl"}`}>{p.name}</h3>
            <p className={`mt-2 leading-relaxed text-muted ${big ? "" : "line-clamp-3 text-[15px]"}`}>{p.summary}</p>
            {big && p.role && <p className="mt-3 text-sm font-medium">{p.role}</p>}
            <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-5">
              <div className="flex flex-wrap gap-2">
                {p.tech.slice(0, big ? 6 : 4).map((id) => (
                  <TechTile key={id} id={id} size="sm" />
                ))}
              </div>
              <span className="inline-flex items-center gap-2 rounded-2xl border-2 border-line px-4 py-2 text-sm font-medium text-ink/80 transition-colors group-hover:border-ink group-hover:text-ink">
                View Details <span className="transition-transform group-hover:translate-x-1">→</span>
              </span>
            </div>
          </div>
        </article>
      </TiltCard>
    </div>
  );
}
