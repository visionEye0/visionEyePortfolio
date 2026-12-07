"use client";

import { motion } from "motion/react";

/** A bento cell: white card that rises into place as it scrolls into view. */
export function Tile({
  children,
  className = "",
  label,
  index,
  id,
  cursor,
  dark = false,
  accent = false,
}: {
  children: React.ReactNode;
  className?: string;
  label?: string;
  index?: string;
  id?: string;
  cursor?: string;
  dark?: boolean;
  accent?: boolean;
}) {
  return (
    <motion.section
      id={id}
      data-cursor={cursor}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={`relative overflow-hidden rounded-[28px] border p-6 sm:p-7 ${
        accent ? "border-signal bg-signal text-white" : dark ? "border-black bg-ink text-white" : "border-line bg-card"
      } ${className}`}
    >
      {label && (
        <p className={`mb-5 flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] uppercase ${accent ? "text-white/75" : dark ? "text-white/50" : "text-muted"}`}>
          {index && <span className={accent ? "text-white" : "text-signal"}>{index}</span>}
          {label}
        </p>
      )}
      {children}
    </motion.section>
  );
}
