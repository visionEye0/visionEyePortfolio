"use client";

import Image from "next/image";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Project } from "@/lib/content";
import { TECH } from "@/lib/tech";
import { TechGlyph, TechTile } from "./TechIcon";

function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

/** Card that tilts toward the pointer, with a soft glare following it. */
export function TiltCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [5, -5]), { stiffness: 200, damping: 20 });
  const ry = useSpring(useTransform(mx, [0, 1], [-6, 6]), { stiffness: 200, damping: 20 });
  const glare = useTransform([mx, my], ([x, y]) => `radial-gradient(500px circle at ${(x as number) * 100}% ${(y as number) * 100}%, rgba(255,255,255,0.55), transparent 45%)`);

  return (
    <motion.div
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width);
        my.set((e.clientY - r.top) / r.height);
      }}
      onPointerLeave={() => {
        mx.set(0.5);
        my.set(0.5);
      }}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 1200 }}
      className={`relative ${className}`}
    >
      {children}
      <motion.div aria-hidden className="pointer-events-none absolute inset-0 rounded-[28px] mix-blend-soft-light" style={{ background: glare }} />
    </motion.div>
  );
}

export function Shot({ p, sizes }: { p: Project; sizes: string }) {
  return (
    <div className="grid-paper relative overflow-hidden rounded-2xl border border-line p-4 sm:p-6">
      <div className="absolute -right-10 -bottom-16 h-48 w-48 rounded-full opacity-30 blur-3xl" style={{ background: p.accent }} />
      <div className="relative overflow-hidden rounded-xl border border-black/10 bg-white shadow-[0_18px_40px_-20px_rgba(0,0,0,0.35)]">
        <div className="flex items-center gap-1.5 border-b border-line px-3 py-2">
          <span className="h-2 w-2 rounded-full bg-[#ff5f57]" />
          <span className="h-2 w-2 rounded-full bg-[#febc2e]" />
          <span className="h-2 w-2 rounded-full bg-[#28c840]" />
          <span className="mx-auto truncate font-mono text-[10px] text-muted">{p.links[0].href.replace(/^https:\/\/|\/$/g, "")}</span>
        </div>
        <div className="relative aspect-[16/10]">
          <Image src={p.image} alt={`${p.name} website`} fill sizes={sizes} className="object-cover object-top" />
        </div>
      </div>
    </div>
  );
}

function ProjectCard({ p, featured, onOpen }: { p: Project; featured?: boolean; onOpen: () => void }) {
  return (
    <TiltCard className="h-full">
      <article
        className={`flex h-full flex-col gap-6 rounded-[28px] border border-line bg-card p-4 shadow-[0_1px_0_rgba(0,0,0,0.04)] sm:p-5 ${
          featured ? "lg:grid lg:grid-cols-[1.25fr_1fr] lg:items-center lg:gap-10" : ""
        }`}
      >
        <Shot p={p} sizes={featured ? "(min-width: 1024px) 640px, 100vw" : "(min-width: 768px) 520px, 100vw"} />
        <div className={`flex flex-1 flex-col px-2 pb-2 ${featured ? "lg:py-4 lg:pr-6" : ""}`}>
          <div className="flex items-center gap-3 font-mono text-[11px] tracking-wider text-muted uppercase">
            <span className="h-2 w-2 rounded-full" style={{ background: p.accent }} />
            {p.tagline} · {p.year}
          </div>
          <h3 className={`mt-3 font-display font-semibold tracking-tight ${featured ? "text-5xl" : "text-3xl"}`}>{p.name}</h3>
          <p className="mt-3 leading-relaxed text-muted">{p.summary}</p>
          {p.role && <p className="mt-4 text-sm font-medium">{p.role}</p>}

          <div className="mt-auto pt-6">
            <p className="text-lg font-medium text-ink/70">Technologies</p>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2.5">
                {p.tech.slice(0, featured ? 7 : 5).map((id) => (
                  <TechTile key={id} id={id} />
                ))}
                {p.tech.length > (featured ? 7 : 5) && (
                  <span className="inline-flex h-12 items-center px-1 font-mono text-xs text-muted">+{p.tech.length - (featured ? 7 : 5)}</span>
                )}
              </div>
              <button
                onClick={onOpen}
                className="group inline-flex items-center gap-3 rounded-2xl border-2 border-line bg-card px-5 py-3 text-base font-medium text-ink/80 transition-all hover:border-ink hover:text-ink"
              >
                View Details
                <Arrow className="transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </div>
        </div>
      </article>
    </TiltCard>
  );
}

export function Details({ p, onClose }: { p: Project; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      prev?.focus();
    };
  }, [onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/40 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${p.id}-title`}
        onClick={(e) => e.stopPropagation()}
        initial={{ y: 40, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 30, opacity: 0, scale: 0.98 }}
        transition={{ type: "spring", stiffness: 260, damping: 26 }}
        className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-[28px] bg-card p-5 shadow-2xl sm:rounded-[28px] sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] tracking-wider text-muted uppercase">
              {p.tagline} · {p.year}
            </p>
            <h3 id={`${p.id}-title`} className="mt-2 font-display text-4xl font-semibold tracking-tight">
              {p.name}
            </h3>
          </div>
          <button ref={closeRef} onClick={onClose} aria-label="Close" className="rounded-full border border-line p-2.5 transition-colors hover:bg-canvas">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        <div className="mt-5">
          <Shot p={p} sizes="(min-width: 768px) 720px, 100vw" />
        </div>
        <p className="mt-6 leading-relaxed text-ink/80">{p.summary}</p>
        {p.role && <p className="mt-3 text-sm font-medium">{p.role}</p>}
        <h4 className="mt-6 font-mono text-xs tracking-wider text-muted uppercase">Highlights</h4>
        <ul className="mt-3 space-y-2.5">
          {p.highlights.map((h) => (
            <li key={h} className="flex gap-3 leading-snug">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: p.accent }} />
              {h}
            </li>
          ))}
        </ul>
        <h4 className="mt-6 font-mono text-xs tracking-wider text-muted uppercase">Technologies</h4>
        <div className="mt-3 flex flex-wrap gap-2">
          {p.tech.map((id) => (
            <span key={id} className="inline-flex items-center gap-2 rounded-xl border border-line px-3 py-2 text-sm">
              <TechGlyph id={id} size={16} />
              {TECH[id].name}
            </span>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          {p.links.map((l, i) => (
            <a
              key={l.href}
              href={l.href}
              target="_blank"
              rel="noreferrer"
              className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-colors ${
                i === 0 ? "bg-ink text-white hover:bg-signal" : "border border-line hover:border-ink"
              }`}
            >
              {l.label} ↗
            </a>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Projects({ projects }: { projects: Project[] }) {
  const [open, setOpen] = useState<Project | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const [first, ...rest] = projects;

  return (
    <section id="work" className="grid-paper border-t border-line px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <p className="font-mono text-xs tracking-[0.2em] text-muted uppercase">
          <span className="text-signal">02</span> · Selected work
        </p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">Things I&apos;ve shipped</h2>
          <p className="max-w-sm text-muted">Live products, not mockups. Open any card for the full story.</p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <div className="md:col-span-2">
            <ProjectCard p={first} featured onOpen={() => setOpen(first)} />
          </div>
          {rest.map((p) => (
            <ProjectCard key={p.id} p={p} onOpen={() => setOpen(p)} />
          ))}
        </div>
      </div>

      <AnimatePresence>{open && <Details key={open.id} p={open} onClose={close} />}</AnimatePresence>
    </section>
  );
}
