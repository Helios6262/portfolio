"use client";

import Link from "next/link";
import { useRef } from "react";
import { Rich } from "@/components/Rich";
import { LoopVideo } from "@/components/LoopVideo";
import type { AwayGroup } from "@/content/site";

// "Away from the desk" on the front page: one tile per hobby, scrolling sideways.
// Each tile opens that hobby on the /away/ page, where all its photos and clips are.
export function AwayStrip({ tags, groups }: { tags: string[]; groups: AwayGroup[] }) {
  const track = useRef<HTMLDivElement>(null);
  const step = (dir: number) => track.current?.scrollBy({ left: dir * 212, behavior: "smooth" });
  return (
    <div className="away">
      <div className="away-text">
        <h2 className="mid">Away from the desk</h2>
        <ul className="away-tags">
          {tags.map((t) => <li key={t}>{t}</li>)}
        </ul>
        <Link className="btn solid away-enter" href="/away/">Step inside <span aria-hidden="true">→</span></Link>
        <div className="away-arrows">
          <button type="button" aria-label="Scroll left" onClick={() => step(-1)}>‹</button>
          <button type="button" aria-label="Scroll right" onClick={() => step(1)}>›</button>
        </div>
      </div>
      <div className="away-track" ref={track}>
        {groups.filter((g) => g.items.length > 0).map((g) => {
          const cover = g.items[0];
          return (
            <Link key={g.id} href={`/away/#${g.id}`} className="away-tile">
              {cover?.kind === "clip" ? (
                <LoopVideo src={cover.src} poster={cover.poster} label={g.caption} />
              ) : cover ? (
                <img src={cover.src} alt={g.caption} loading="lazy" />
              ) : (
                <div className="ph-box"><span className="hint">{g.wanted[0]}</span></div>
              )}
              <span className="away-tile-title">{g.title}{g.items.length > 0 && <small> · {g.items.length}</small>}</span>
              <span className="away-tile-cap"><Rich text={g.caption} /></span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
