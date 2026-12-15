"use client";

import Link from "next/link";
import { useState } from "react";
import type { Collection } from "@/content/projects";
import { Photo } from "./Photo";
import { Rich } from "./Rich";

export function ProjectGrid({ collection }: { collection: Collection }) {
  const groups = ["All", ...Array.from(new Set(collection.projects.map((p) => p.group)))];
  const [active, setActive] = useState("All");
  const [changed, setChanged] = useState(false);
  const shown = collection.projects.filter((p) => active === "All" || p.group === active);

  return (
    <>
      {collection.filterByGroup && (
        <div className="chips" role="group" aria-label={`Filter by ${collection.groupLabel.toLowerCase()}`}>
          {groups.map((g) => (
            <button key={g} type="button" className="chip" aria-pressed={g === active} onClick={() => { setActive(g); setChanged(true); }}>
              {g}
            </button>
          ))}
        </div>
      )}
      {/* key: the grid is redrawn when the filter changes, so the cards deal in again */}
      <div className={changed ? "cards dealt" : "cards"} key={active}>
        {shown.map((p, n) => (
          <Link className="card" key={p.slug} style={changed ? ({ "--n": n } as React.CSSProperties) : undefined} href={`/projects/${collection.slug}/${p.slug}/`}>
            <Photo src={p.image} hint="Project photo" alt={p.title} />
            <span className="label">
              <Rich text={`${p.group} · ${p.when}`} />
            </span>
            <h3>{p.title}</h3>
            <p>
              <Rich text={p.summary} />
            </p>
          </Link>
        ))}
      </div>
    </>
  );
}
