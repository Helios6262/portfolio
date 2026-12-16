import Link from "next/link";
import type { Metadata } from "next";
import { site } from "@/content/site";
import { collections } from "@/content/projects";
import { PageHead } from "@/components/PageHead";
import { NextUp } from "@/components/NextUp";
import { Rich } from "@/components/Rich";
import { SectionRail } from "@/components/SectionRail";

export const metadata: Metadata = { title: "Projects" };

const words = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];

// Every project on one page, under its group. A group's picture and name open the group; a row opens the project.
export default function ProjectsPage() {
  const s = site.sections.find((x) => x.id === "projects")!;
  const total = collections.reduce((n, c) => n + c.projects.length, 0);
  const say = s.say || `**${total} projects** in ${words[collections.length] ?? collections.length} groups. Open a group, or go straight to a project.`;
  return (
    <main className="row page sec">
      <SectionRail sections={[["top", "Top"], ...collections.map((c) => [c.slug, c.title] as [string, string])]} />
      <div className="wrap">
        <PageHead id={s.id} n={s.n} title={s.title} say={say} />
        <div className="sec-stack">
          {collections.map((c, i) => {
            const cover = c.tile.image ?? c.projects.find((p) => p.image)?.image ?? null;
            const n = String(i + 1).padStart(2, "0");
            return (
              <section className="bubble pgroup" id={c.slug} key={c.slug}>
                <div className="pgroup-side">
                  <Link className={`pgroup-cover${cover ? "" : " blank"}`} href={`/projects/${c.slug}/`} aria-label={`Open ${c.title}`}>
                    {cover ? <img src={cover} alt="" loading="lazy" /> : <b aria-hidden="true">{n}</b>}
                    {cover && <span className="pcard-n">{n}</span>}
                  </Link>
                  <h2><Link href={`/projects/${c.slug}/`}>{c.title}</Link></h2>
                  <span className="label">{c.projects.length} {c.projects.length === 1 ? "project" : "projects"}</span>
                  <p><Rich text={c.intro} /></p>
                  <Link className="btn small go" href={`/projects/${c.slug}/`}>Open the group <i aria-hidden="true">→</i></Link>
                </div>
                <ol className="plist">
                  {c.projects.map((p) => (
                    <li key={p.slug}>
                      <Link href={`/projects/${c.slug}/${p.slug}/`}>
                        <span className="plist-main">
                          <b>{p.title}{p.model3d && <span className="tag">3D</span>}</b>
                          <span><Rich text={p.summary} /></span>
                        </span>
                        {c.filterByGroup && <span className="label"><Rich text={p.group} /></span>}
                        <i aria-hidden="true">→</i>
                      </Link>
                    </li>
                  ))}
                </ol>
              </section>
            );
          })}
        </div>
        <NextUp next={{ href: "/about/", label: "About", kicker: "Next · 02" }} />
      </div>
    </main>
  );
}
