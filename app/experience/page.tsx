import type { Metadata } from "next";
import { site } from "@/content/site";
import { PageHead } from "@/components/PageHead";
import { RoleRow } from "@/components/Roles";
import { Results } from "@/components/Results";
import { NextUp } from "@/components/NextUp";
import { OpenFromHash } from "@/components/OpenFromHash";
import { SectionRail } from "@/components/SectionRail";

export const metadata: Metadata = { title: "Experience" };

// Every role, grouped, and the competition results. The latest role starts open; a link such as #abb opens that row.
export default function ExperiencePage() {
  const s = site.sections.find((x) => x.id === "experience")!;
  const { experience, results } = site;
  const groups = Array.from(new Set(experience.entries.map((e) => e.group)));
  return (
    <main className="row page sec">
      <SectionRail sections={[["top", "Top"], ["roles", "Roles"], ...(results.show ? [["results", "Results"] as [string, string]] : [])]} />
      <OpenFromHash />
      <div className="wrap">
        <PageHead id={s.id} n={s.n} title={s.title} say={s.say} />
        <div className="sec-stack">
          <div className="bubble roles" id="roles">
            <h2 className="mid">Work experience</h2>
            {groups.map((g) => (
              <div className="role-group" key={g}>
                <h3 className="label">{g}</h3>
                <div className="rows">
                  {experience.entries.filter((e) => e.group === g).map((e) => (
                    <RoleRow e={e} key={e.id} open={e === experience.entries[0]} />
                  ))}
                </div>
              </div>
            ))}
          </div>
          {results.show && <div id="results"><Results /></div>}
        </div>
        <NextUp back={{ href: "/about/", label: "About", kicker: "Back · 02" }} next={{ href: "/interests/", label: "Interests", kicker: "Next · 04" }} />
      </div>
    </main>
  );
}
