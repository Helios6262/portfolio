import Link from "next/link";
import { site } from "@/content/site";
import { collections } from "@/content/projects";
import { SectionIcon } from "@/components/SectionIcon";

type Row = { label: string; n: number; href: string };

// The front page's doors: one square per section of the menu, in menu order.
// The name opens the section's page; each row under it opens one part of that page.
// Every number is counted from the content, so it cannot drift from what the pages show.
export function SectionSquares() {
  const { experience, results, education, service, shelf, places } = site;
  const groups = Array.from(new Set(experience.entries.map((e) => e.group)));
  const rows: Record<string, Row[]> = {
    projects: collections.map((c) => ({ label: c.title, n: c.projects.length, href: `/projects/${c.slug}/` })),
    experience: [
      ...groups.map((g) => {
        const roles = experience.entries.filter((e) => e.group === g);
        return { label: g, n: roles.length, href: `/experience/#${roles[0].id}` };
      }),
      ...(results.show ? [{ label: "Competition results", n: results.rows.length, href: "/experience/#results" }] : []),
    ],
    about: [
      { label: "Places", n: places.items.length, href: "/about/#map" },
      { label: "Education", n: education.entries.length, href: "/about/#education" },
      { label: service.title, n: service.items.length, href: "/about/#service" },
      { label: "On my shelf", n: shelf.length, href: "/about/#shelf" },
    ],
  };
  return (
    <div className="squares">
      {site.sections.map((s) => (
        <section className="bubble square" key={s.id} aria-label={s.title}>
          <Link className="square-head" href={s.href}>
            <span className="ix-k"><SectionIcon id={s.id} size={16} /><span>{s.n}</span></span>
            <span className="square-t">{s.title}</span>
            <i aria-hidden="true">→</i>
          </Link>
          <ul className="square-rows">
            {(rows[s.id] ?? []).map((r) => (
              <li key={r.href}>
                <Link href={r.href}>
                  <span>{r.label}</span>
                  {r.n > 1 && <em>{r.n}</em>}
                  <i aria-hidden="true">→</i>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
