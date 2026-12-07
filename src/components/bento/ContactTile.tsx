"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { profile } from "@/lib/content";
import { Tile } from "./Tile";

export default function ContactTile() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  return (
    <Tile id="contact" className="col-span-12" label="Contact" index="08" accent>
      <div className="grid items-end gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <h2 className="font-display text-5xl leading-[0.95] font-bold tracking-[-0.04em] sm:text-7xl">
            Hiring? I can
            <br />
            start right away.
          </h2>
          <p className="mt-5 max-w-lg text-lg text-white/85">Full-stack, frontend or security-minded roles. Remote or on-site. I reply within a day.</p>
        </div>
        <div className="space-y-3">
          <div className="flex items-center gap-2 rounded-2xl bg-white/15 p-2 pl-4 backdrop-blur">
            <a href={`mailto:${profile.email}`} className="min-w-0 flex-1 truncate font-medium underline-offset-4 hover:underline">
              {profile.email}
            </a>
            <button
              onClick={copy}
              data-cursor="Copy"
              className="relative h-10 w-24 shrink-0 overflow-hidden rounded-xl bg-white text-sm font-semibold text-ink"
              aria-live="polite"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={copied ? "y" : "n"}
                  initial={{ y: 16, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -16, opacity: 0 }}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  {copied ? "Copied ✓" : "Copy"}
                </motion.span>
              </AnimatePresence>
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2 text-sm font-semibold">
            <a href={profile.resume} download className="rounded-xl bg-ink px-3 py-3 text-center text-white hover:bg-black">
              Résumé
            </a>
            <a href={profile.linkedin} target="_blank" rel="noreferrer" className="rounded-xl bg-white/15 px-3 py-3 text-center hover:bg-white/25">
              LinkedIn ↗
            </a>
            <a href={profile.github} target="_blank" rel="noreferrer" className="rounded-xl bg-white/15 px-3 py-3 text-center hover:bg-white/25">
              GitHub ↗
            </a>
          </div>
        </div>
      </div>
    </Tile>
  );
}
