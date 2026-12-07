import { profile, projects, stops } from "@/lib/content";
import { STACK_GROUPS, TECH } from "@/lib/tech";
import { TechTile } from "./TechIcon";

/** The recruiter view: the whole résumé on one screen, no scrolling tricks. */
export default function TldrView() {
  const jobs = [...stops].reverse().filter((s) => s.start);
  const edu = stops.find((s) => !s.start);

  return (
    <div className="grid-paper min-h-screen px-4 pt-24 pb-16 sm:px-6">
      <div className="mx-auto max-w-4xl rounded-[28px] border border-line bg-card p-6 shadow-[0_30px_60px_-40px_rgba(0,0,0,0.35)] sm:p-10">
        <header className="flex flex-wrap items-start justify-between gap-6 border-b border-line pb-8">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" /> Immediate joiner
            </p>
            <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight sm:text-5xl">{profile.name}</h1>
            <p className="mt-2 text-lg text-muted">
              Full-stack engineer & penetration tester · {profile.yearsExperience} years · {profile.location}
            </p>
          </div>
          <div className="flex flex-col gap-2 text-sm">
            <a href={profile.resume} download className="rounded-full bg-ink px-5 py-2.5 text-center font-medium text-white hover:bg-signal">
              Download résumé (PDF)
            </a>
            <a href={`mailto:${profile.email}`} className="text-center text-muted underline-offset-4 hover:text-ink hover:underline">
              {profile.email}
            </a>
          </div>
        </header>

        <section className="py-8">
          <h2 className="font-mono text-xs tracking-[0.2em] text-muted uppercase">Experience</h2>
          <div className="mt-5 space-y-7">
            {jobs.map((s) => (
              <div key={s.id} className="grid gap-2 sm:grid-cols-[9rem_1fr]">
                <p className="font-mono text-xs text-muted sm:pt-1">
                  {s.start} – {s.end}
                </p>
                <div>
                  <p className="font-semibold">
                    <span className="mr-2 inline-block h-2.5 w-2.5 rounded-[3px] align-middle" style={{ background: s.color }} />
                    {s.role} · {s.company}
                    <span className="font-normal text-muted"> — {s.city}</span>
                  </p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-ink/80 marker:text-line">
                    {s.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="border-t border-line py-8">
          <h2 className="font-mono text-xs tracking-[0.2em] text-muted uppercase">Projects</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {projects.map((p) => (
              <a key={p.id} href={p.links[0].href} target="_blank" rel="noreferrer" className="rounded-2xl border border-line p-4 transition-colors hover:border-ink">
                <p className="font-semibold">{p.name} ↗</p>
                <p className="mt-1 text-sm text-muted">{p.tagline}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {p.tech.slice(0, 4).map((id) => (
                    <TechTile key={id} id={id} size="sm" />
                  ))}
                </div>
              </a>
            ))}
          </div>
        </section>

        <section className="border-t border-line py-8">
          <h2 className="font-mono text-xs tracking-[0.2em] text-muted uppercase">Skills</h2>
          <dl className="mt-5 space-y-2 text-sm">
            {STACK_GROUPS.map((g) => (
              <div key={g.group} className="grid gap-1 sm:grid-cols-[9rem_1fr]">
                <dt className="font-medium">{g.group}</dt>
                <dd className="text-ink/75">{g.ids.map((id) => TECH[id].name).join(" · ")}</dd>
              </div>
            ))}
          </dl>
        </section>

        {edu && (
          <section className="border-t border-line pt-8">
            <h2 className="font-mono text-xs tracking-[0.2em] text-muted uppercase">Education</h2>
            <p className="mt-3 text-sm">
              <span className="font-semibold">BCA</span> — {edu.kind}, {edu.company} · {edu.end}
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
