import type { Metadata } from "next";
import { collections } from "@/content/projects";
import { PageHead } from "@/components/PageHead";
import { NextUp } from "@/components/NextUp";
import { SectionRail } from "@/components/SectionRail";
import { ProjectOrbit } from "@/components/ProjectOrbit";
import { ProjectStage } from "@/components/ProjectStage";
import { winOf } from "@/lib/windows";
import { doors, section } from "@/lib/sections";
import Link from "next/link";

export const metadata: Metadata = { title: "Projects" };

const words = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
const two = (i: number) => String(i + 1).padStart(2, "0");
// The groups' names where room is short (the tabs on a phone).
const SHORT: Record<string, string> = { engineering: "eRacing", leadership: "Leadership", university: "University", personal: "Personal" };

// The showroom: one group at a time on a wide stage, chosen with the tabs above it. Its projects are dark glass
// windows on a slowly turning ring: the one in front is named under it, and every window opens its project.
// The full list of a group is on the group's own page, in the same windows.
export default function ProjectsPage() {
  const s = section("projects");
  const total = collections.reduce((n, c) => n + c.projects.length, 0);
  const say = s.say || `**${total} projects** in ${words[collections.length] ?? collections.length} groups. Every window opens one.`;
  return (
    <main className="row page sec">
      <SectionRail sections={[["top", "Top"], ...collections.map((c) => [c.slug, c.title] as [string, string])]} />
      <div className="wrap">
        <PageHead id={s.id} n={s.n} title={s.title} say={say} />
        <ProjectStage tabs={collections.map((c, i) => ({ id: c.slug, n: two(i), title: c.title, short: SHORT[c.slug] ?? c.title, count: c.projects.length }))}>
          {collections.map((c, i) => {
            const wins = c.projects.map((p, k) => winOf(c, p, k));
            // In front at first: a window with a picture, and the one with most pictures beside it.
            const shown: number[] = c.projects.map((p) => (p.cutout || p.cardPhoto || p.image ? 1 : 0));
            const len = shown.length;
            const score = (k: number) => (shown[k] ? 2 + shown[(k + 1) % len] + shown[(k + len - 1) % len] : 0);
            const start = shown.reduce((best, _, k) => (score(k) > score(best) ? k : best), 0);
            const count = `${c.projects.length} ${c.projects.length === 1 ? "project" : "projects"}`;
            return (
              <section className={`bubble ogroup${i === 0 ? " on" : ""}`} id={c.slug} key={c.slug} role="tabpanel" aria-labelledby={`tab-${c.slug}`}>
                <header className="ogroup-head">
                  <Link className="btn small go ogroup-all" href={`/projects/${c.slug}/`} aria-label={`${c.title}: all ${count}`}>
                    <span>All {c.projects.length}</span><i aria-hidden="true">→</i>
                  </Link>
                </header>
                <ProjectOrbit wins={wins} label={`${c.title}: ${count}`} start={start} />
              </section>
            );
          })}
        </ProjectStage>
        <NextUp {...doors("projects")} />
      </div>
    </main>
  );
}
