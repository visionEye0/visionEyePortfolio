"use client";

import { useEffect, useRef } from "react";

const GAP = 28;
const RADIUS = 150;
const PUSH = 22;
const LINE_COLORS = [
  [37, 99, 235],
  [14, 159, 110],
  [242, 96, 12],
];

/**
 * A field of dots that bends away from the pointer and lights up in the
 * career-line colours. When the pointer is idle a slow wave rolls through so
 * touch screens see it move too.
 */
export default function DotField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    let dots: { x: number; y: number; ox: number; oy: number }[] = [];
    const pointer = { x: -9999, y: -9999, lastMove: 0 };
    let raf = 0;
    let visible = true;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = [];
      for (let y = GAP / 2; y < h; y += GAP) for (let x = GAP / 2; x < w; x += GAP) dots.push({ x, y, ox: 0, oy: 0 });
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, w, h);
      const idle = time - pointer.lastMove > 2500;
      // the idle "ghost" sweeps a lazy figure-eight across the field
      const px = idle ? w * (0.5 + 0.38 * Math.sin(time / 2600)) : pointer.x;
      const py = idle ? h * (0.5 + 0.3 * Math.sin(time / 1700)) : pointer.y;
      const colorIdx = Math.floor((px / Math.max(w, 1)) * LINE_COLORS.length);
      const [r, g, b] = LINE_COLORS[Math.max(0, Math.min(LINE_COLORS.length - 1, colorIdx))];

      for (const d of dots) {
        const dx = d.x - px;
        const dy = d.y - py;
        const dist = Math.hypot(dx, dy);
        let tx = 0;
        let ty = 0;
        let k = 0;
        if (dist < RADIUS && dist > 0.01) {
          k = (1 - dist / RADIUS) ** 2;
          tx = (dx / dist) * PUSH * k;
          ty = (dy / dist) * PUSH * k;
        }
        d.ox += (tx - d.ox) * 0.12;
        d.oy += (ty - d.oy) * 0.12;
        const size = 1.1 + k * 2.2;
        ctx.fillStyle = k > 0.02 ? `rgba(${r},${g},${b},${0.25 + k * 0.75})` : "rgba(20,20,20,0.16)";
        ctx.beginPath();
        ctx.arc(d.x + d.ox, d.y + d.oy, size, 0, Math.PI * 2);
        ctx.fill();
      }
      if (visible && !reduce) raf = requestAnimationFrame(draw);
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.lastMove = performance.now();
    };
    const onLeave = () => {
      pointer.x = pointer.y = -9999;
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(draw);
    });

    resize();
    io.observe(canvas);
    window.addEventListener("resize", resize);
    const host = canvas.parentElement ?? canvas;
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    if (reduce) draw(0);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", resize);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />;
}
