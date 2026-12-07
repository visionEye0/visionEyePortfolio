import Bento from "@/components/bento/Bento";
import Portfolio from "@/components/Portfolio";
import TldrView from "@/components/TldrView";
import { profile } from "@/lib/content";
import { getCalendar, getFoodvitaMergedPRs, getRecentPRs } from "@/lib/github";

const NAV = [
  { label: "Experience", href: "#experience" },
  { label: "FoodVita", href: "#work" },
  { label: "Toolbox", href: "#stack" },
  { label: "Contact", href: "#contact" },
];

export default async function Home({ searchParams }: PageProps<"/">) {
  // read on the server so a shared ?view=tldr link opens straight on the résumé
  const initialMode = (await searchParams).view === "tldr" ? "tldr" : "explore";
  const [calendar, mergedPRs, prs] = await Promise.all([
    getCalendar(profile.githubUser),
    getFoodvitaMergedPRs(profile.githubUser),
    getRecentPRs(profile.githubUser, 3),
  ]);

  const foodvitaPRs = mergedPRs != null ? `${mergedPRs}` : "70+";
  const stats = [
    { value: profile.yearsExperience, label: "years shipping software" },
    { value: "3", label: "companies across India" },
    calendar ? { value: calendar.total.toLocaleString("en-US"), label: "GitHub contributions / yr" } : { value: "3", label: "live products" },
  ];

  // the tile only draws the last 20 weeks; don't ship the whole year to the client
  const recent = calendar && { total: calendar.total, weeks: calendar.weeks.slice(-20) };

  return (
    <Portfolio
      nav={NAV}
      initialMode={initialMode}
      explore={<Bento stats={stats} foodvitaPRs={foodvitaPRs} calendar={recent} prs={prs} year={new Date().getFullYear()} />}
      tldr={<TldrView />}
    />
  );
}
