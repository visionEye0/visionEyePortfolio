import { ContributionGrid, PullRequestList } from "@/components/Activity";
import DepartureBoard, { type BoardRow } from "@/components/DepartureBoard";
import DotField from "@/components/DotField";
import Journey from "@/components/Journey";
import Portfolio from "@/components/Portfolio";
import Projects from "@/components/Projects";
import StackExplorer from "@/components/StackExplorer";
import Terminal from "@/components/Terminal";
import TldrView from "@/components/TldrView";
import { profile, projects, stops } from "@/lib/content";
import { getCalendar, getFoodvitaMergedPRs, getRecentPRs } from "@/lib/github";

function Icon({ d }: { d: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d={d} />
    </svg>
  );
}
const GITHUB =
  "M12 2C6.48 2 2 6.58 2 12.25c0 4.53 2.87 8.37 6.84 9.73.5.09.68-.22.68-.49l-.01-1.71c-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.05 1.53 1.05.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.7 0 0 .84-.28 2.75 1.05a9.4 9.4 0 0 1 5 0c1.91-1.33 2.75-1.05 2.75-1.05.55 1.4.2 2.44.1 2.7.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.81-4.57 5.06.36.32.68.94.68 1.9l-.01 2.81c0 .27.18.59.69.49A10.25 10.25 0 0 0 22 12.25C22 6.58 17.52 2 12 2z";
const LINKEDIN =
  "M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14zm-8 15v-7H9v7h2zm-1-8a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4zM15.5 18v-3.85c0-1.34-.62-2.15-1.75-2.15-.92 0-1.45.62-1.7 1.2l-.07.18V18h-2v-7h2v1.06c.4-.6 1.05-1.3 2.05-1.3 1.8 0 3.47 1.2 3.47 3.9V18h-2z";

export default async function Home() {
  const [calendar, mergedPRs, recentPRs] = await Promise.all([
    getCalendar(profile.githubUser),
    getFoodvitaMergedPRs(profile.githubUser),
    getRecentPRs(profile.githubUser, 6),
  ]);

  const jobs = [...stops].reverse().filter((s) => s.start);
  const board: BoardRow[] = [
    ...jobs.map((s) => ({
      time: s.current ? "NOW" : s.start.slice(-4),
      dest: s.company,
      via: `${s.role.replace("→", "/")} · ${s.city}`,
      status: s.current ? "On board" : "Arrived",
      color: s.color,
      live: s.current,
      href: "#journey",
    })),
    { time: "NEXT", dest: "Your team?", via: "Full-time · remote or on-site", status: "Boarding", color: "#ffffff", href: "#contact" },
  ];

  const stats = [
    { value: profile.yearsExperience, label: "years shipping production software" },
    { value: mergedPRs ? `${mergedPRs}` : "70+", label: "PRs merged into FoodVita" },
    calendar
      ? { value: calendar.total.toLocaleString("en-US"), label: "GitHub contributions this year" }
      : { value: "3", label: "companies, from e-commerce to delivery" },
  ];

  const explore = (
    <main id="top">
      {/* ───────── Hero ───────── */}
      <section className="relative isolate overflow-hidden pt-28 pb-16 sm:pt-32">
        <DotField />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-0 h-40 bg-gradient-to-b from-transparent to-canvas" />
        <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-12 px-6 lg:grid-cols-[1.2fr_1fr] lg:gap-14">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-card/90 px-3 py-1.5 text-xs font-medium shadow-sm backdrop-blur">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600" />
              </span>
              Immediate joiner · open to full-stack roles
            </p>
            <h1 className="mt-7 font-display text-[3.4rem] leading-[0.92] font-bold tracking-[-0.045em] sm:text-7xl xl:text-[6.25rem]">
              Pranav
              <br />
              Krishna<span className="text-signal">.</span>
            </h1>
            <p className="mt-7 max-w-xl text-xl leading-relaxed text-ink/70 sm:text-[1.4rem]">
              Full-stack engineer who ships <span className="text-ink">web, mobile and AI products</span> — and, as a former penetration tester,
              breaks them before attackers do.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <a href="#journey" className="group inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-signal">
                Ride the career line
                <span className="transition-transform group-hover:translate-y-0.5">↓</span>
              </a>
              <a href={profile.resume} download className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-card px-6 py-3.5 text-sm font-medium transition-colors hover:border-ink">
                Download résumé
              </a>
              <a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="rounded-full border border-ink/15 bg-card p-3.5 transition-colors hover:border-ink">
                <Icon d={GITHUB} />
              </a>
              <a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="rounded-full border border-ink/15 bg-card p-3.5 transition-colors hover:border-ink">
                <Icon d={LINKEDIN} />
              </a>
            </div>
          </div>

          <DepartureBoard rows={board} />
        </div>

        <dl className="relative z-10 mx-auto mt-16 grid max-w-6xl gap-3 px-6 sm:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl border border-line bg-card/90 px-6 py-5 backdrop-blur">
              <dt className="sr-only">{s.label}</dt>
              <dd className="font-display text-4xl font-semibold tracking-tight">{s.value}</dd>
              <dd className="mt-1 text-sm text-muted">{s.label}</dd>
            </div>
          ))}
        </dl>
        <p className="relative z-10 mt-10 text-center font-mono text-[11px] tracking-[0.25em] text-muted uppercase"><span className="hidden sm:inline">Move your cursor · </span>Scroll to depart</p>
      </section>

      <Journey stops={stops} />
      <Projects projects={projects} />
      <StackExplorer stops={stops} projects={projects} />

      {/* ───────── GitHub ───────── */}
      <section id="activity" className="grid-paper border-t border-line px-6 py-24 sm:py-32">
        <div className="mx-auto max-w-6xl">
          <p className="font-mono text-xs tracking-[0.2em] text-muted uppercase">
            <span className="text-signal">04</span> · Activity
          </p>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">Shipping, every week</h2>
            <p className="max-w-sm text-muted">Live from GitHub, refreshed hourly. FoodVita&apos;s repo is private, so its PRs aren&apos;t linked.</p>
          </div>
          <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_24rem] lg:items-start">
            {calendar ? (
              <ContributionGrid calendar={calendar} githubUrl={profile.github} />
            ) : (
              <a href={profile.github} target="_blank" rel="noreferrer" className="flex items-center justify-center rounded-3xl border border-line bg-card p-10 font-medium">
                See my contributions on GitHub ↗
              </a>
            )}
            {recentPRs.length > 0 && <PullRequestList prs={recentPRs} githubUser={profile.githubUser} />}
          </div>
        </div>
      </section>

      {/* ───────── Contact ───────── */}
      <section id="contact" className="border-t border-line bg-card px-6 py-24 sm:py-32">
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="font-mono text-xs tracking-[0.2em] text-muted uppercase">
              <span className="text-signal">05</span> · Contact
            </p>
            <h2 className="mt-3 font-display text-5xl leading-[0.95] font-bold tracking-[-0.04em] sm:text-7xl">
              Next stop:
              <br />
              <span className="text-signal">your team.</span>
            </h2>
            <p className="mt-6 max-w-md text-lg text-muted">
              I can join immediately. Hiring for a full-stack, frontend or security-minded role? I reply within a day.
            </p>
            <a href={`mailto:${profile.email}`} className="group mt-8 inline-flex items-center gap-3 border-b-2 border-ink pb-1 text-xl font-semibold break-all sm:text-2xl">
              {profile.email}
              <span className="transition-transform group-hover:translate-x-1">→</span>
            </a>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={profile.resume} download className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-white hover:bg-signal">
                Résumé (PDF)
              </a>
              <a href={profile.github} target="_blank" rel="noreferrer" className="rounded-full border border-line px-5 py-2.5 text-sm font-medium hover:border-ink">
                GitHub ↗
              </a>
              <a href={profile.linkedin} target="_blank" rel="noreferrer" className="rounded-full border border-line px-5 py-2.5 text-sm font-medium hover:border-ink">
                LinkedIn ↗
              </a>
            </div>
          </div>
          <Terminal />
        </div>
      </section>

      <footer className="border-t border-line bg-canvas">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-2 px-6 py-6 font-mono text-xs text-muted sm:flex-row">
          <p>© {new Date().getFullYear()} {profile.name} · {profile.location}</p>
          <a href="#top" className="hover:text-ink">
            Back to the first stop ↑
          </a>
        </div>
      </footer>
    </main>
  );

  return <Portfolio explore={explore} tldr={<TldrView />} />;
}
