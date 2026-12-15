"use client";

import { useRef } from "react";
import { Rich } from "@/components/Rich";
import { LoopVideo } from "@/components/LoopVideo";

export type AwayTile = {
  caption: string;
  hint: string;
  image: string | null;
  video: string | null; // muted, looping mp4; image is used as its poster
};

// "Away from the desk": the hobbies as a row of photo and video tiles that scrolls sideways.
export function AwayStrip({ tags, tiles }: { tags: string[]; tiles: AwayTile[] }) {
  const track = useRef<HTMLDivElement>(null);
  const step = (dir: number) => track.current?.scrollBy({ left: dir * 212, behavior: "smooth" });
  return (
    <div className="away">
      <div className="away-text">
        <h2 className="mid">Away from the desk</h2>
        <ul className="away-tags">
          {tags.map((t) => <li key={t}>{t}</li>)}
        </ul>
        <div className="away-arrows">
          <button type="button" aria-label="Scroll left" onClick={() => step(-1)}>‹</button>
          <button type="button" aria-label="Scroll right" onClick={() => step(1)}>›</button>
        </div>
      </div>
      <div className="away-track" ref={track}>
        {tiles.map((t) => (
          <figure key={t.caption} className="away-tile">
            {t.video ? (
              <LoopVideo src={t.video} poster={t.image ?? undefined} label={t.caption} />
            ) : t.image ? (
              <img src={t.image} alt={t.caption} loading="lazy" />
            ) : (
              <div className="ph-box"><span className="hint">{t.hint}</span></div>
            )}
            <figcaption><Rich text={t.caption} /></figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
