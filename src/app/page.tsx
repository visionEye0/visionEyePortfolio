import Bento from "@/components/bento/Bento";
import Portfolio from "@/components/Portfolio";
import TldrView from "@/components/TldrView";
import { profile } from "@/lib/content";
import { getCalendar, getFoodvitaMergedPRs, getRecentPRs } from "@/lib/github";

const NAV = [
  { label: "Experience", href: "#experience" },
  { label: "Work", href: "#work" },
  { label: "Toolbox", href: "#stack" },
  { label: "Contact", href: "#contact" },
];

export default async function Home() {
  const [calendar, mergedPRs, prs] = await Promise.all([
    getCalendar(profile.githubUser),
    getFoodvitaMergedPRs(profile.githubUser),
    getRecentPRs(profile.githubUser, 6),
  ]);

  const stats = [
    { value: profile.yearsExperience, label: "years shipping software" },
    { value: mergedPRs ? `${mergedPRs}` : "70+", label: "PRs merged into FoodVita" },
    calendar ? { value: calendar.total.toLocaleString("en-US"), label: "GitHub contributions / yr" } : { value: "3", label: "companies" },
  ];

  return <Portfolio nav={NAV} explore={<Bento stats={stats} calendar={calendar} prs={prs} />} tldr={<TldrView />} />;
}
