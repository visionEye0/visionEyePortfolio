import { TECH, type TechId } from "@/lib/tech";

/** A logo tile: white rounded square with the brand mark, name on hover. */
export function TechTile({ id, size = "md", active = false }: { id: TechId; size?: "sm" | "md"; active?: boolean }) {
  const tech = TECH[id];
  const box = size === "sm" ? "h-9 w-9 rounded-lg" : "h-12 w-12 rounded-xl";
  const glyph = size === "sm" ? 18 : 22;
  return (
    <span className="group/tile relative inline-flex">
      <span
        className={`${box} inline-flex items-center justify-center border bg-card transition-all duration-200 group-hover/tile:-translate-y-0.5 group-hover/tile:shadow-md ${
          active ? "border-ink shadow-md" : "border-line shadow-[0_1px_0_rgba(0,0,0,0.04)]"
        }`}
      >
        <TechGlyph id={id} size={glyph} />
      </span>
      <span
        role="tooltip"
        className="pointer-events-none absolute -top-8 left-1/2 z-20 -translate-x-1/2 rounded-md bg-ink px-2 py-1 text-[11px] font-medium whitespace-nowrap text-white opacity-0 transition-opacity group-hover/tile:opacity-100"
      >
        {tech.name}
      </span>
      <span className="sr-only">{tech.name}</span>
    </span>
  );
}

export function TechGlyph({ id, size = 22 }: { id: TechId; size?: number }) {
  const tech = TECH[id];
  if (tech.icon) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill={tech.color} aria-hidden>
        <path d={tech.icon.path} />
      </svg>
    );
  }
  const mono = tech.monogram ?? tech.name.slice(0, 2);
  return (
    <span
      aria-hidden
      className="font-mono leading-none font-bold tracking-tight"
      style={{ color: tech.color, fontSize: mono.length > 2 ? size * 0.42 : size * 0.6 }}
    >
      {mono}
    </span>
  );
}
