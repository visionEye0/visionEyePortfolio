"use client";

import type MatterJS from "matter-js";
import { useEffect, useRef, useState } from "react";
import { projects, stops } from "@/lib/content";
import { STACK_GROUPS, TECH, type Tech, type TechId } from "@/lib/tech";
import { TechGlyph } from "../TechIcon";
import { Tile } from "./Tile";

const IDS = STACK_GROUPS.flatMap((g) => g.ids);

type Api = { shake: () => void; reset: () => void };

/** Every tool on my résumé as a physical tile: they drop in, you can grab and fling them. */
export default function StackPit() {
  const box = useRef<HTMLDivElement>(null);
  const els = useRef<(HTMLDivElement | null)[]>([]);
  const api = useRef<Api | null>(null);
  const [tile, setTile] = useState(48);
  const [selected, setSelected] = useState<TechId | null>(null);
  const [group, setGroup] = useState<Tech["group"] | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    function start(el: HTMLDivElement, Matter: typeof MatterJS) {
      const { Engine, Bodies, Body, Composite, Constraint } = Matter;
      let W = el.clientWidth;
      let H = el.clientHeight;
      const size = W < 520 ? 38 : 48;
      setTile(size);

      const engine = Engine.create({ gravity: { x: 0, y: 1, scale: 0.0012 } });
      const wallOpts = { isStatic: true, friction: 0.3 };
      const ground = Bodies.rectangle(W / 2, H + 30, 6000, 60, wallOpts);
      const left = Bodies.rectangle(-30, H / 2 - H, 60, H * 4, wallOpts);
      const right = Bodies.rectangle(W + 30, H / 2 - H, 60, H * 4, wallOpts);
      const spawn = (i: number) => ({ x: size + Math.random() * (W - size * 2), y: -size - i * (size * 0.55) - Math.random() * 40 });
      const bodies = IDS.map((_, i) => {
        const p = spawn(i);
        return Bodies.rectangle(p.x, p.y, size, size, {
          chamfer: { radius: size * 0.24 },
          restitution: 0.35,
          friction: 0.35,
          frictionAir: 0.015,
          angle: (Math.random() - 0.5) * 1.2,
        });
      });
      Composite.add(engine.world, [ground, left, right, ...bodies]);

      const paint = () => {
        bodies.forEach((b, i) => {
          const e = els.current[i];
          if (e) e.style.transform = `translate(${b.position.x - size / 2}px, ${b.position.y - size / 2}px) rotate(${b.angle}rad)`;
        });
      };
      paint();

      /* ── dragging ── */
      let grab: { c: MatterJS.Constraint; id: number; i: number; start: { x: number; y: number; t: number }; moved: boolean } | null = null;
      const local = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        return { x: e.clientX - r.left, y: e.clientY - r.top };
      };
      const onDown = (e: PointerEvent) => {
        if (grab) return; // one tile at a time; a second finger is ignored
        const target = (e.target as HTMLElement).closest<HTMLElement>("[data-i]");
        if (!target) return;
        const i = Number(target.dataset.i);
        const b = bodies[i];
        const p = local(e);
        target.setPointerCapture(e.pointerId);
        const c = Constraint.create({
          pointA: p,
          bodyB: b,
          pointB: { x: p.x - b.position.x, y: p.y - b.position.y },
          stiffness: 0.18,
          damping: 0.08,
          length: 0,
        });
        Composite.add(engine.world, c);
        grab = { c, id: e.pointerId, i, start: { ...p, t: performance.now() }, moved: false };
      };
      const onMove = (e: PointerEvent) => {
        if (!grab || e.pointerId !== grab.id) return;
        const p = local(e);
        grab.c.pointA = p;
        if (Math.hypot(p.x - grab.start.x, p.y - grab.start.y) > 6) grab.moved = true;
      };
      const onUp = (e: PointerEvent) => {
        if (!grab || e.pointerId !== grab.id) return;
        Composite.remove(engine.world, grab.c);
        if (!grab.moved && performance.now() - grab.start.t < 400) setSelected(IDS[grab.i]);
        grab = null;
      };
      el.addEventListener("pointerdown", onDown);
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerup", onUp);
      el.addEventListener("pointercancel", onUp);

      /* ── loop, only while on screen ── */
      let raf = 0;
      let last = 0;
      const step = (t: number) => {
        Engine.update(engine, Math.min(t - (last || t - 16), 32));
        last = t;
        paint();
        raf = requestAnimationFrame(step);
      };
      const io = new IntersectionObserver(([entry]) => {
        cancelAnimationFrame(raf);
        last = 0;
        if (entry.isIntersecting) raf = requestAnimationFrame(step);
      }, { threshold: 0.15 });
      io.observe(el);

      const ro = new ResizeObserver(() => {
        // hidden (e.g. while TL;DR is showing) reads as 0×0: keep the last real size
        if (!el.clientWidth || !el.clientHeight) return;
        W = el.clientWidth;
        H = el.clientHeight;
        Body.setPosition(ground, { x: W / 2, y: H + 30 });
        Body.setPosition(right, { x: W + 30, y: H / 2 - H });
        Body.setPosition(left, { x: -30, y: H / 2 - H });
        for (const b of bodies) {
          const x = Math.min(Math.max(b.position.x, size), W - size);
          if (x !== b.position.x) Body.setPosition(b, { x, y: b.position.y });
        }
      });
      ro.observe(el);

      api.current = {
        shake: () =>
          bodies.forEach((b) => {
            Body.setVelocity(b, { x: (Math.random() - 0.5) * 16, y: -10 - Math.random() * 12 });
            Body.setAngularVelocity(b, (Math.random() - 0.5) * 0.4);
          }),
        reset: () =>
          bodies.forEach((b, i) => {
            Body.setPosition(b, spawn(i));
            Body.setVelocity(b, { x: 0, y: 0 });
            Body.setAngle(b, (Math.random() - 0.5) * 1.2);
          }),
      };

      return () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        el.removeEventListener("pointerdown", onDown);
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerup", onUp);
        el.removeEventListener("pointercancel", onUp);
        Engine.clear(engine);
      };
    }

    // matter-js is only fetched once the pit is about to scroll into view
    let stop: (() => void) | undefined;
    let gone = false;
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        import("matter-js").then(({ default: Matter }) => {
          if (!gone) stop = start(el, Matter);
        });
      },
      { rootMargin: "600px 0px" },
    );
    near.observe(el);
    return () => {
      gone = true;
      near.disconnect();
      stop?.();
    };
  }, []);

  const sel = selected ? TECH[selected] : null;
  const match = (ids: TechId[]) => !!selected && (ids.includes(selected) || (selected === "react" && ids.includes("reactNative")));
  const at = stops.filter((s) => match(s.tech));
  const built = projects.filter((p) => match(p.tech));

  return (
    <Tile id="stack" className="col-span-12 lg:col-span-8" label={`The toolbox · ${IDS.length} tools`} index="05">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-h-[3.25rem] max-w-md" aria-live="polite">
          {sel && selected ? (
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-card shadow-sm">
                <TechGlyph id={selected} size={22} />
              </span>
              <p className="text-sm leading-snug">
                <span className="font-semibold">{sel.name}</span>
                <span className="text-muted"> · {sel.group}</span>
                <br />
                <span className="text-muted">
                  {at.length || built.length
                    ? [at.length ? `Used at ${at.map((s) => s.company).join(", ")}` : "", built.length ? `shipped in ${built.map((p) => p.name).join(", ")}` : ""]
                        .filter(Boolean)
                        .join(" · ")
                    : "On my résumé; ask me how I've used it."}
                </span>
              </p>
            </div>
          ) : (
            <p className="text-[15px] text-muted">
              Grab a logo and fling it. <span className="text-ink">Tap one</span> to see where I&apos;ve used it.
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <button onClick={() => api.current?.shake()} className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-signal">
            Shake it
          </button>
          <button onClick={() => api.current?.reset()} className="rounded-full border border-line px-4 py-2 text-sm font-medium hover:border-ink">
            Drop again
          </button>
        </div>
      </div>

      <div className="no-scrollbar -mx-1 mt-4 flex gap-1.5 overflow-x-auto px-1">
        {STACK_GROUPS.map((g) => (
          <button
            key={g.group}
            onClick={() => setGroup((x) => (x === g.group ? null : g.group))}
            aria-pressed={group === g.group}
            className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              group === g.group ? "border-ink bg-ink text-white" : "border-line text-muted hover:border-ink/40 hover:text-ink"
            }`}
          >
            {g.group}
          </button>
        ))}
      </div>

      <div
        ref={box}
        data-cursor="Grab & fling"
        className="grid-paper relative mt-4 h-[340px] overflow-hidden rounded-2xl border border-line sm:h-[380px]"
        role="group"
        aria-label="Technologies. Each logo can be tapped to learn where it was used."
      >
        {IDS.map((id, i) => {
          const dim = group && TECH[id].group !== group;
          return (
            <div
              key={id}
              data-i={i}
              ref={(e) => {
                els.current[i] = e;
              }}
              role="button"
              tabIndex={0}
              aria-label={TECH[id].name}
              title={TECH[id].name}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setSelected(id);
                }
              }}
              className={`absolute top-0 left-0 flex cursor-grab touch-none items-center justify-center rounded-[12px] border bg-card shadow-[0_2px_0_rgba(0,0,0,0.06),0_8px_16px_-10px_rgba(0,0,0,0.3)] transition-opacity duration-300 select-none active:cursor-grabbing ${
                selected === id ? "border-ink ring-2 ring-signal" : "border-line"
              } ${dim ? "opacity-25" : "opacity-100"}`}
              style={{ width: tile, height: tile, transform: "translate(-200px,-200px)" }}
            >
              <TechGlyph id={id} size={tile * 0.46} />
            </div>
          );
        })}
      </div>
    </Tile>
  );
}
