"use client";

import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useEffect, useRef } from "react";
import type { Project } from "@/lib/content";
import { TECH } from "@/lib/tech";
import { TechGlyph } from "./TechIcon";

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

/** A browser window around a site screenshot, with the site's address in the title bar. */
export function BrowserFrame({
  p,
  sizes,
  className = "",
  imageClassName = "",
}: {
  p: Project;
  sizes: string;
  className?: string;
  imageClassName?: string;
}) {
  return (
    <div className={`overflow-hidden rounded-xl border border-black/10 bg-white ${className}`}>
      <div className="flex items-center gap-1.5 border-b border-line px-3 py-1.5">
        <span className="h-2 w-2 rounded-full bg-[#ff5f57]" />
        <span className="h-2 w-2 rounded-full bg-[#febc2e]" />
        <span className="h-2 w-2 rounded-full bg-[#28c840]" />
        <span className="mx-auto truncate font-mono text-[10px] text-muted">{p.links[0].href.replace(/^https:\/\/|\/$/g, "")}</span>
      </div>
      <div className="relative aspect-[16/10]">
        <Image src={p.image} alt={`${p.name} website`} fill sizes={sizes} className={`object-cover object-top ${imageClassName}`} />
      </div>
    </div>
  );
}

/** A screenshot on graph paper with a soft glow in the project's colour. */
export function Shot({ p, sizes, className = "", imageClassName = "" }: { p: Project; sizes: string; className?: string; imageClassName?: string }) {
  return (
    <div className={`grid-paper relative overflow-hidden rounded-2xl border border-line ${className}`}>
      <div className="absolute -right-10 -bottom-14 h-44 w-44 rounded-full opacity-40 blur-3xl" style={{ background: p.accent }} />
      <BrowserFrame p={p} sizes={sizes} imageClassName={imageClassName} className="relative shadow-[0_16px_36px_-18px_rgba(0,0,0,0.4)]" />
    </div>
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
          <Shot p={p} sizes="(min-width: 768px) 720px, 100vw" className="p-4 sm:p-6" />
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
