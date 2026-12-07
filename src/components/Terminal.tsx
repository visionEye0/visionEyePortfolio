"use client";

import { useEffect, useRef, useState } from "react";
import { profile, projects, stops } from "@/lib/content";

type Line = { kind: "in" | "out" | "err"; text: React.ReactNode };

const link = (href: string, label: string) => (
  <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="text-[#7dd3fc] underline underline-offset-2">
    {label}
  </a>
);

const COMMANDS: Record<string, { help?: string; run: () => React.ReactNode | null }> = {
  help: {
    help: "list commands",
    run: () => (
      <>
        {Object.entries(COMMANDS)
          .filter(([, c]) => c.help)
          .map(([name, c]) => (
            <div key={name}>
              <span className="inline-block w-24 text-[#fbbf24]">{name}</span>
              <span className="text-white/60">{c.help}</span>
            </div>
          ))}
      </>
    ),
  },
  whoami: {
    help: "the short version",
    run: () =>
      `${profile.name} — full-stack engineer & penetration tester, ${profile.yearsExperience} years in. Based in ${profile.location}. Can join immediately.`,
  },
  experience: {
    help: "where I've worked",
    run: () => (
      <>
        {[...stops].reverse().filter((s) => s.start).map((s) => (
          <div key={s.id}>
            <span style={{ color: s.color }}>■</span> {s.start} – {s.end} <span className="text-white">{s.company}</span> · {s.role}
          </div>
        ))}
      </>
    ),
  },
  projects: {
    help: "things I've shipped",
    run: () => (
      <>
        {projects.map((p) => (
          <div key={p.id}>
            <span style={{ color: p.accent }}>■</span> <span className="text-white">{p.name}</span> — {p.tagline} · {link(p.links[0].href, p.links[0].label)}
          </div>
        ))}
      </>
    ),
  },
  email: { help: "send me a message", run: () => <>Opening your mail app… or write to {link(`mailto:${profile.email}`, profile.email)}</> },
  resume: { help: "download my résumé (PDF)", run: () => <>Downloading… {link(profile.resume, "Pranav-Krishna-Resume.pdf")}</> },
  github: { help: "open GitHub", run: () => link(profile.github, profile.github.replace("https://", "")) },
  linkedin: { help: "open LinkedIn", run: () => link(profile.linkedin, profile.linkedin.replace("https://", "")) },
  "sudo hire-pranav": {
    help: "you know you want to",
    run: () => (
      <>
        <div className="text-emerald-300">[sudo] permission granted. Excellent judgement.</div>
        <div>Next step: {link(`mailto:${profile.email}?subject=Let's talk about a role`, "say hello")} — I reply within a day.</div>
      </>
    ),
  },
  ls: { run: () => "experience/  projects/  resume.pdf  .secrets" },
  "cat .secrets": { run: () => "Nice try. Access denied — I test for that kind of thing for a living. 🔒" },
  clear: { help: "clear the screen", run: () => null },
};

const SUGGESTED = ["whoami", "experience", "projects", "resume", "sudo hire-pranav"];

export default function Terminal() {
  const [lines, setLines] = useState<Line[]>([
    { kind: "out", text: "Welcome. Type a command, or tap one below. Try `help`." },
  ]);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState(-1);
  const scroller = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [lines]);

  const run = (raw: string) => {
    const cmd = raw.trim().toLowerCase().replace(/\s+/g, " ");
    if (!cmd) return;
    setHistory((h) => [cmd, ...h]);
    setCursor(-1);
    if (cmd === "clear") return setLines([]);
    const found = COMMANDS[cmd];
    const out: Line = found
      ? { kind: "out", text: found.run() }
      : { kind: "err", text: `command not found: ${cmd} — try \`help\`` };
    setLines((l) => [...l, { kind: "in", text: cmd }, out]);
    if (cmd === "email") window.location.href = `mailto:${profile.email}`;
    if (cmd === "resume") window.open(profile.resume, "_blank");
  };

  return (
    <div className="overflow-hidden rounded-3xl border border-black bg-[#0d0d0d] font-mono text-[13px] text-white/80 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.6)]">
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
        <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
        <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
        <span className="h-3 w-3 rounded-full bg-[#28c840]" />
        <span className="ml-3 text-xs text-white/40">visitor@pranav — zsh</span>
      </div>
      <div ref={scroller} className="no-scrollbar h-72 space-y-1.5 overflow-y-auto p-5" onClick={() => input.current?.focus()}>
        {lines.map((l, i) => (
          <div key={i} className={l.kind === "err" ? "text-rose-300" : ""}>
            {l.kind === "in" ? (
              <>
                <span className="text-emerald-400">➜</span> <span className="text-[#7dd3fc]">~</span> <span className="text-white">{l.text}</span>
              </>
            ) : (
              l.text
            )}
          </div>
        ))}
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            run(value);
            setValue("");
          }}
        >
          <span className="text-emerald-400">➜</span>
          <span className="text-[#7dd3fc]">~</span>
          <input
            ref={input}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowUp" && history.length) {
                e.preventDefault();
                const next = Math.min(cursor + 1, history.length - 1);
                setCursor(next);
                setValue(history[next]);
              } else if (e.key === "ArrowDown") {
                e.preventDefault();
                const next = cursor - 1;
                setCursor(Math.max(next, -1));
                setValue(next >= 0 ? history[next] : "");
              }
            }}
            aria-label="Terminal command"
            autoComplete="off"
            spellCheck={false}
            className="flex-1 bg-transparent text-white caret-[#fbbf24] outline-none focus-visible:outline-none"
            placeholder="type help"
          />
        </form>
      </div>
      <div className="no-scrollbar flex gap-2 overflow-x-auto border-t border-white/10 px-4 py-3">
        {SUGGESTED.map((c) => (
          <button
            key={c}
            onClick={() => run(c)}
            className="shrink-0 rounded-full border border-white/15 px-3 py-1 text-xs text-white/70 transition-colors hover:border-[#fbbf24] hover:text-[#fbbf24]"
          >
            {c}
          </button>
        ))}
      </div>
    </div>
  );
}
