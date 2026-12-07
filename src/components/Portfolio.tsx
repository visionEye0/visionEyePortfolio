"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { profile } from "@/lib/content";

type Mode = "explore" | "tldr";

const NAV = [
  { label: "Experience", href: "#journey" },
  { label: "Work", href: "#work" },
  { label: "Stack", href: "#stack" },
  { label: "Contact", href: "#contact" },
];

function ModeSwitch({ mode, onChange }: { mode: Mode; onChange: (m: Mode) => void }) {
  const options: { id: Mode; label: string; hint: string }[] = [
    { id: "explore", label: "Explore", hint: "The interactive tour" },
    { id: "tldr", label: "TL;DR", hint: "One-page résumé for recruiters" },
  ];
  return (
    <div role="radiogroup" aria-label="View" className="relative flex rounded-full border border-line bg-canvas p-1">
      {options.map((o) => (
        <button
          key={o.id}
          role="radio"
          aria-checked={mode === o.id}
          title={o.hint}
          onClick={() => onChange(o.id)}
          className={`relative z-10 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors sm:px-4 ${mode === o.id ? "text-white" : "text-muted hover:text-ink"}`}
        >
          {mode === o.id && (
            <motion.span layoutId="mode-thumb" className="absolute inset-0 -z-10 rounded-full bg-ink" transition={{ type: "spring", stiffness: 400, damping: 32 }} />
          )}
          {o.label}
        </button>
      ))}
    </div>
  );
}

export default function Portfolio({
  explore,
  tldr,
  nav = NAV,
}: {
  explore: React.ReactNode;
  tldr: React.ReactNode;
  nav?: { label: string; href: string }[];
}) {
  const [mode, setMode] = useState<Mode>("explore");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("view");
    if (fromUrl === "tldr") setMode("tldr");
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const change = (m: Mode) => {
    setMode(m);
    const url = new URL(window.location.href);
    if (m === "tldr") url.searchParams.set("view", "tldr");
    else url.searchParams.delete("view");
    url.hash = "";
    window.history.replaceState(null, "", url);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled || mode === "tldr" ? "border-b border-line bg-card/85 backdrop-blur-md" : "bg-transparent"
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <a href="#top" onClick={() => mode === "tldr" && change("explore")} className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink font-mono text-xs font-bold text-white">PK</span>
            <span className="hidden font-display text-[15px] font-semibold tracking-tight sm:block">{profile.name}</span>
          </a>

          <ModeSwitch mode={mode} onChange={change} />

          <nav className="flex items-center gap-1">
            {mode === "explore" &&
              nav.map((l) => (
                <a key={l.href} href={l.href} className="hidden rounded-full px-3 py-1.5 text-sm text-muted transition-colors hover:text-ink xl:block">
                  {l.label}
                </a>
              ))}
            <a
              href={profile.resume}
              download
              className="ml-1 inline-flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-signal sm:px-4"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" aria-hidden>
                <path d="M12 4v12m0 0-5-5m5 5 5-5M5 20h14" />
              </svg>
              <span className="hidden sm:inline">Résumé</span>
            </a>
          </nav>
        </div>
      </header>

      <div hidden={mode !== "explore"}>{explore}</div>
      {mode === "tldr" && tldr}
    </>
  );
}
