import Link from "next/link";
import type { Metadata } from "next";
import { collections } from "@/content/projects";
import { PageHead } from "@/components/PageHead";
import { NextUp } from "@/components/NextUp";
import { SectionRail } from "@/components/SectionRail";
import { ProjectOrbit, type OrbitWin } from "@/components/ProjectOrbit";
import { doors, section } from "@/lib/sections";

export const metadata: Metadata = { title: "Projects" };

const words = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
const two = (i: number) => String(i + 1).padStart(2, "0");

// The four groups side by side, so the whole of the work is in view at once. Each group shows its projects
// as windows on a slowly turning ring: the one in front is named under it, and every window opens its project.
// The full list of a group is on the group's own page.
export default function ProjectsPage() {
  const s = section("projects");
  const total = collections.reduce((n, c) => n + c.projects.length, 0);
  const say = s.say || `**${total} projects** in ${words[collections.length] ?? collections.length} groups. Every window opens one.`;
  return (
    <main className="row page sec">
      <SectionRail sections={[["top", "Top"], ...collections.map((c) => [c.slug, c.title] as [string, string])]} />
      <div className="wrap">
        <PageHead id={s.id} n={s.n} title={s.title} say={say} />
        <div className="ogroups">
          {collections.map((c, i) => {
            const wins: OrbitWin[] = c.projects.map((p, k) => ({
              href: `/projects/${c.slug}/${p.slug}/`,
              n: two(k),
              title: p.title,
              summary: p.summary,
              tag: c.filterByGroup ? p.group : null,
              image: p.image,
              fig: p.metrics[0]?.value ?? null,
              figLabel: p.metrics[0]?.label ?? null,
              model: !!p.model3d,
            }));
            // a picture in front at first, where the group has one
            const start = Math.max(0, c.projects.findIndex((p) => p.image));
            const count = `${c.projects.length} ${c.projects.length === 1 ? "project" : "projects"}`;
            return (
              <section className="bubble ogroup" id={c.slug} key={c.slug}>
                <header className="ogroup-head">
                  <span className="ix-k"><span>{two(i)}</span></span>
                  <h2><Link href={`/projects/${c.slug}/`}>{c.title}</Link></h2>
                  <Link className="btn small go ogroup-all" href={`/projects/${c.slug}/`} aria-label={`${c.title}: all ${count}`}>
                    <span>All {c.projects.length}</span><i aria-hidden="true">→</i>
                  </Link>
                </header>
                <ProjectOrbit wins={wins} label={`${c.title}: ${count}`} start={start} delay={i * 900} />
              </section>
            );
          })}
        </div>
        <NextUp {...doors("projects")} />
      </div>
    </main>
  );
}
