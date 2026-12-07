"use client";

import { AnimatePresence } from "motion/react";
import { useCallback, useState } from "react";
import { projects, type Project } from "@/lib/content";
import type { Calendar, PullRequest } from "@/lib/github";
import { Details } from "../Projects";
import BugHunt from "./BugHunt";
import CareerMap from "./CareerMap";
import ContactTile from "./ContactTile";
import CursorLabel from "./CursorLabel";
import ExperienceDial from "./ExperienceDial";
import GithubTile from "./GithubTile";
import IntroTile from "./IntroTile";
import ProjectTile from "./ProjectTile";
import StackPit from "./StackPit";

export default function Bento({
  stats,
  calendar,
  prs,
}: {
  stats: { value: string; label: string }[];
  calendar: Calendar | null;
  prs: PullRequest[];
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

        <ExperienceDial />
        <ProjectTile p={foodvita} big onOpen={() => setOpen(foodvita)} className="col-span-12 lg:col-span-5" />

        <div id="work" className="col-span-12 -mb-3 scroll-mt-24 sm:-mb-4" />
        {rest.map((p) => (
          <ProjectTile key={p.id} p={p} onOpen={() => setOpen(p)} className="col-span-12 md:col-span-6 lg:col-span-4" />
        ))}
        <BugHunt />

        <StackPit />
        <GithubTile calendar={calendar} prs={prs} />

        <ContactTile />
      </div>

      <footer className="mx-auto mt-8 flex max-w-6xl flex-col justify-between gap-2 px-2 font-mono text-xs text-muted sm:flex-row">
        <p>© {new Date().getFullYear()} Pranav Krishna · Calicut, Kerala</p>
        <a href="#top" className="hover:text-ink">
          Back to top ↑
        </a>
      </footer>

      <AnimatePresence>{open && <Details key={open.id} p={open} onClose={close} />}</AnimatePresence>
    </main>
  );
}
