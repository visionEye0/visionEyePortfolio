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

export default async function Home() {
  const [calendar, mergedPRs, prs] = await Promise.all([
    getCalendar(profile.githubUser),
    getFoodvitaMergedPRs(profile.githubUser),
    getRecentPRs(profile.githubUser, 6),
  ]);

  const foodvitaPRs = mergedPRs ? `${mergedPRs}` : "70+";
  const stats = [
    { value: profile.yearsExperience, label: "years shipping software" },
    { value: "3", label: "companies across India" },
    calendar ? { value: calendar.total.toLocaleString("en-US"), label: "GitHub contributions / yr" } : { value: "3", label: "live products" },
  ];

  return <Portfolio nav={NAV} explore={<Bento stats={stats} foodvitaPRs={foodvitaPRs} calendar={calendar} prs={prs} />} tldr={<TldrView />} />;
}
