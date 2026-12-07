const HOUR = 3600;
const FOODVITA_REPO = "nefro313/Foodvita";

/** GitHub request; the token is optional, since public search works anonymously (at a lower rate limit). */
async function gh<T>(
  url: string,
  token: string | undefined,
  revalidate: number,
  init?: RequestInit,
): Promise<T | null> {
  try {
    const res = await fetch(url, {
      ...init,
      headers: { Accept: "application/vnd.github+json", ...(token && { Authorization: `Bearer ${token}` }), ...init?.headers },
      next: { revalidate },
    });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

/* ───────────── Contribution calendar ───────────── */

export type Level = 0 | 1 | 2 | 3 | 4;
export type Day = { date: string; count: number; level: Level };
export type Calendar = { total: number; weeks: Day[][] };

const LEVELS: Record<string, Level> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

type CalendarResponse = {
  data?: {
    user?: {
      contributionsCollection: {
        contributionCalendar: {
          totalContributions: number;
          weeks: { contributionDays: { date: string; contributionCount: number; contributionLevel: string }[] }[];
        };
      };
    };
  };
};

/** Last 12 months of contributions, or null when unavailable. */
export async function getCalendar(user: string): Promise<Calendar | null> {
  if (!process.env.GITHUB_TOKEN) return null; // GraphQL needs a token
  const data = await gh<CalendarResponse>("https://api.github.com/graphql", process.env.GITHUB_TOKEN, HOUR, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query: `query($u:String!){user(login:$u){contributionsCollection{contributionCalendar{
        totalContributions weeks{contributionDays{date contributionCount contributionLevel}}}}}}`,
      variables: { u: user },
    }),
  });
  const cal = data?.data?.user?.contributionsCollection.contributionCalendar;
  if (!cal) return null;
  return {
    total: cal.totalContributions,
    weeks: cal.weeks.map((w) =>
      w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount, level: LEVELS[d.contributionLevel] ?? 0 })),
    ),
  };
}

/* ───────────── Pull requests ───────────── */

export type PullRequest = {
  id: number;
  title: string;
  repo: string;
  /** null for PRs in private repos, which visitors can't open */
  url: string | null;
  state: "merged" | "open" | "closed";
  date: string;
};

type SearchItem = {
  id: number;
  title: string;
  html_url: string;
  state: "open" | "closed";
  created_at: string;
  repository_url: string;
  pull_request?: { merged_at: string | null };
};
type SearchResponse = { total_count: number; items: SearchItem[] };

function toPR(item: SearchItem): PullRequest {
  const repo = item.repository_url.split("/").slice(-2).join("/");
  const isPrivate = repo.toLowerCase() === FOODVITA_REPO.toLowerCase();
  const merged = item.pull_request?.merged_at;
  return {
    id: item.id,
    title: item.title,
    repo: isPrivate ? "FoodVita" : repo,
    url: isPrivate ? null : item.html_url,
    state: merged ? "merged" : item.state,
    date: merged ?? item.created_at,
  };
}

const search = (q: string, token: string | undefined, perPage: number) =>
  gh<SearchResponse>(
    `https://api.github.com/search/issues?q=${encodeURIComponent(q)}&sort=updated&order=desc&per_page=${perPage}`,
    token,
    HOUR,
  );

/** Latest PRs to other people's repos and to FoodVita, newest first. */
export async function getRecentPRs(user: string, limit = 6): Promise<PullRequest[]> {
  // a PR merged today may have been opened long ago, so take a wider, recently-updated
  // pool and sort it by merge date before cutting it down
  const pool = Math.max(limit, 30);
  const privateToken = process.env.GITHUB_TOKEN_CLASSIC;
  const [publicPRs, foodvitaPRs] = await Promise.all([
    search(`author:${user} type:pr -user:${user}`, process.env.GITHUB_TOKEN, pool),
    privateToken ? search(`author:${user} type:pr repo:${FOODVITA_REPO}`, privateToken, pool) : null,
  ]);
  const byId = new Map<number, SearchItem>();
  for (const item of [...(publicPRs?.items ?? []), ...(foodvitaPRs?.items ?? [])]) byId.set(item.id, item);
  return [...byId.values()]
    .map(toPR)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, limit);
}

/** Merged PRs by the user in the (private) FoodVita repo, or null when unavailable. */
export async function getFoodvitaMergedPRs(user: string): Promise<number | null> {
  if (!process.env.GITHUB_TOKEN_CLASSIC) return null; // private repo
  const data = await search(`author:${user} type:pr repo:${FOODVITA_REPO} is:merged`, process.env.GITHUB_TOKEN_CLASSIC, 1);
  return data?.total_count ?? null;
}
