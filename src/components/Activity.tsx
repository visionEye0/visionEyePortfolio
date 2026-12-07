import type { Calendar, Level, PullRequest } from "@/lib/github";

const LEVEL_CLASS: Record<Level, string> = {
  0: "bg-ink/[0.07]",
  1: "bg-signal/30",
  2: "bg-signal/55",
  3: "bg-signal/80",
  4: "bg-signal",
};

const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) => new Date(iso).toLocaleDateString("en-US", { timeZone: "UTC", ...opts });

function monthLabels(weeks: Calendar["weeks"]) {
  let prevMonth = -1;
  let lastShown = -Infinity;
  return weeks.map((w, i) => {
    const month = new Date(w[0].date).getUTCMonth();
    // label each new month, but never closer than 3 columns to the last label
    const show = month !== prevMonth && i - lastShown >= 3 && i < weeks.length - 2;
    prevMonth = month;
    if (!show) return "";
    lastShown = i;
    return fmt(w[0].date, { month: "short" });
  });
}

export function ContributionGrid({ calendar, githubUrl }: { calendar: Calendar; githubUrl: string }) {
  const labels = monthLabels(calendar.weeks);
  const activeDays = calendar.weeks.flat().filter((d) => d.count > 0).length;

  return (
    <div className="rounded-3xl border border-line bg-card p-6 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-4xl font-semibold tracking-tight">{calendar.total.toLocaleString("en-US")}</p>
          <p className="mt-1 text-sm text-muted">contributions in the last year · {activeDays} active days</p>
        </div>
        <a href={githubUrl} target="_blank" rel="noreferrer" className="font-mono text-xs text-muted underline decoration-line underline-offset-4 hover:text-ink hover:decoration-signal">
          {githubUrl.replace(/^https:\/\//, "")} ↗
        </a>
      </div>

      {/* rtl so narrow screens open on the most recent weeks */}
      <div className="mt-8 overflow-x-auto pb-2" dir="rtl">
        <div dir="ltr" className="inline-block">
          <div className="mb-2 flex gap-[3px] font-mono text-[10px] text-muted" aria-hidden>
            {labels.map((l, i) => (
              <span key={i} className="w-[11px] shrink-0 overflow-visible whitespace-nowrap">
                {l}
              </span>
            ))}
          </div>
          <div className="flex gap-[3px]" role="img" aria-label={`${calendar.total} GitHub contributions in the last year`}>
            {calendar.weeks.map((week, i) => (
              <div key={i} className={`flex flex-col gap-[3px] ${i === 0 ? "justify-end" : "justify-start"}`}>
                {week.map((d) => (
                  <span
                    key={d.date}
                    title={`${d.count} contribution${d.count === 1 ? "" : "s"} on ${fmt(d.date, { month: "short", day: "numeric", year: "numeric" })}`}
                    className={`block h-[11px] w-[11px] rounded-[2px] transition-transform hover:scale-[1.6] hover:ring-1 hover:ring-ink ${LEVEL_CLASS[d.level]}`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-end gap-1.5 font-mono text-[10px] text-muted" aria-hidden>
        Less
        {([0, 1, 2, 3, 4] as Level[]).map((l) => (
          <span key={l} className={`h-[11px] w-[11px] rounded-[2px] ${LEVEL_CLASS[l]}`} />
        ))}
        More
      </div>
    </div>
  );
}

const STATE_STYLE: Record<PullRequest["state"], string> = {
  merged: "bg-ink text-white",
  open: "border border-emerald-700/40 text-emerald-800",
  closed: "border border-line text-muted",
};

export function PullRequestList({ prs, githubUser }: { prs: PullRequest[]; githubUser: string }) {
  return (
    <div className="flex flex-col rounded-3xl border border-line bg-card">
      <div className="flex items-center justify-between border-b border-line px-6 py-4">
        <p className="font-mono text-xs tracking-widest text-muted uppercase">Recent pull requests</p>
        <span className="relative flex h-2 w-2" aria-hidden>
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-50" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-signal" />
        </span>
      </div>
      <ul className="flex-1 divide-y divide-line">
        {prs.map((pr) => {
          const body = (
            <>
              <div className="flex items-center gap-2">
                <span className={`rounded-full px-2 py-0.5 font-mono text-[10px] uppercase ${STATE_STYLE[pr.state]}`}>{pr.state}</span>
                <span className="truncate font-mono text-xs text-muted">{pr.repo}</span>
                <span className="ml-auto shrink-0 font-mono text-xs text-muted">{fmt(pr.date, { month: "short", day: "numeric" })}</span>
              </div>
              <p className="mt-2 line-clamp-2 text-sm leading-snug">{pr.title}</p>
            </>
          );
          return (
            <li key={pr.id}>
              {pr.url ? (
                <a href={pr.url} target="_blank" rel="noreferrer" className="block px-6 py-4 transition-colors hover:bg-canvas">
                  {body}
                </a>
              ) : (
                <div className="px-6 py-4">{body}</div>
              )}
            </li>
          );
        })}
      </ul>
      <a
        href={`https://github.com/search?q=author%3A${githubUser}+type%3Apr&type=pullrequests&s=created&o=desc`}
        target="_blank"
        rel="noreferrer"
        className="border-t border-line px-6 py-4 text-sm font-medium transition-colors hover:bg-canvas"
      >
        All pull requests ↗
      </a>
    </div>
  );
}
