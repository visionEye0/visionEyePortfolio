"use client";

import { AnimatePresence } from "motion/react";
import { useCallback, useState } from "react";
import { projects, type Project } from "@/lib/content";
import type { Calendar, PullRequest } from "@/lib/github";
import { Details } from "../ProjectParts";
import BugHunt from "./BugHunt";
import CareerLine from "./CareerLine";
import CareerMap from "./CareerMap";
import ContactTile from "./ContactTile";
import CursorLabel from "./CursorLabel";
import FoodvitaFeature from "./FoodvitaFeature";
import GithubTile from "./GithubTile";
import IntroTile from "./IntroTile";
import ProjectTile from "./ProjectTile";
import StackPit from "./StackPit";

export default function Bento({
  stats,
  foodvitaPRs,
  calendar,
  prs,
  year,
}: {
  stats: { value: string; label: string }[];
  foodvitaPRs: string;
  calendar: Calendar | null;
  prs: PullRequest[];
  /** from the server, so cached HTML and hydration agree on it */
  year: number;
}) {
  const [open, setOpen] = useState<Project | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const [foodvita, ...rest] = projects;

  return (
    <main id="top" className="grid-paper min-h-screen px-3 pt-24 pb-10 sm:px-6">
      <CursorLabel />
      <div className="mx-auto grid max-w-6xl grid-cols-12 gap-3 sm:gap-4">
        <IntroTile stats={stats} />
        <CareerMap />

        <CareerLine />

        <FoodvitaFeature p={foodvita} prs={foodvitaPRs} onOpen={() => setOpen(foodvita)} />

        {rest.map((p) => (
          <ProjectTile key={p.id} p={p} onOpen={() => setOpen(p)} className="col-span-12 md:col-span-6 lg:col-span-4" />
        ))}
        <BugHunt />

        <StackPit />
        <GithubTile calendar={calendar} prs={prs} />

        <ContactTile />
      </div>

      <footer className="mx-auto mt-8 flex max-w-6xl flex-col justify-between gap-2 px-2 font-mono text-xs text-muted sm:flex-row">
        <p>© {year} Pranav Krishna · Calicut, Kerala</p>
        <a href="#top" className="hover:text-ink">
          Back to top ↑
        </a>
      </footer>

      <AnimatePresence>{open && <Details key={open.id} p={open} onClose={close} />}</AnimatePresence>
    </main>
  );
}
