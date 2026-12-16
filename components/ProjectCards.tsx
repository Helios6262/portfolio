import Link from "next/link";
import { collections } from "@/content/projects";

// The four project groups as cards that look like you can open them.
// Cover: the group's own picture, else the first project picture in it; else a list of what is inside.
export function ProjectCards() {
  return (
    <div className="pcards">
      {collections.map((c, i) => {
        const cover = c.tile.image ?? c.projects.find((p) => p.image)?.image ?? null;
        return (
          <Link className={`pcard${cover ? "" : " list"}`} key={c.slug} href={`/projects/${c.slug}/`}>
            <div className="pcard-cover">
              {cover ? (
                <img src={cover} alt="" loading="lazy" />
              ) : (
                <ol>
                  {c.projects.slice(0, 4).map((p) => <li key={p.slug}>{p.title}</li>)}
                  {c.projects.length > 4 && <li className="more-n">+ {c.projects.length - 4} more</li>}
                </ol>
              )}
              <span className="pcard-n">{String(i + 1).padStart(2, "0")}</span>
            </div>
            <div className="pcard-body">
              <h3>{c.title}</h3>
              <span className="label">{c.projects.length} {c.projects.length === 1 ? "project" : "projects"}</span>
              <span className="pcard-go" aria-hidden="true">Open <i>→</i></span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
