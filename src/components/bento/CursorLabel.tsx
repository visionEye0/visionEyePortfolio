"use client";

import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useState, useSyncExternalStore } from "react";

const FINE = "(pointer: fine)";
const subscribe = (notify: () => void) => {
  const mq = window.matchMedia(FINE);
  mq.addEventListener("change", notify);
  return () => mq.removeEventListener("change", notify);
};

/**
 * A small label that trails the pointer and says what a tile does ("Drag",
 * "Open", "Fling"…). Reads the nearest [data-cursor] ancestor. Mouse only.
 */
export default function CursorLabel() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 500, damping: 40, mass: 0.4 });
  const [label, setLabel] = useState<string | null>(null);
  const enabled = useSyncExternalStore(subscribe, () => window.matchMedia(FINE).matches, () => false);

  useEffect(() => {
    if (!enabled) return;
    const onMove = (e: PointerEvent) => {
      x.set(e.clientX + 18);
      y.set(e.clientY + 18);
      const el = (e.target as HTMLElement | null)?.closest?.("[data-cursor]");
      setLabel(el?.getAttribute("data-cursor") ?? null);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [enabled, x, y]);

  if (!enabled) return null;
  return (
    <motion.div className="pointer-events-none fixed top-0 left-0 z-[100]" style={{ x: sx, y: sy }} aria-hidden>
      <AnimatePresence>
        {label && (
          <motion.span
            key={label}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ duration: 0.15 }}
            className="block rounded-full bg-ink px-3 py-1.5 font-mono text-[11px] font-medium whitespace-nowrap text-white shadow-lg"
          >
            {label}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
