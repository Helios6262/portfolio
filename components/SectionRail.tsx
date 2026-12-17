"use client";
// The dot rail on the right of a page (computers with room beside the 1024px layout):
// one dot per block of the page, the current one grows, the name shows on hover. Clicks glide there (SmoothScroll).
import { useEffect, useState } from "react";

export function SectionRail({ sections }: { sections: [string, string][] }) {
  const [on, setOn] = useState(0);
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const line = innerHeight * 0.4;
      let cur = 0;
      let last = 0;
      sections.forEach(([id], i) => {
        if (id === "top") return;
        const el = document.getElementById(id);
        if (!el || !el.getClientRects().length) return; // hidden: a group in another tab of the Projects page
        last = i;
        if (el.getBoundingClientRect().top < line) cur = i;
      });
      // the last block can be too short to reach the line: the bottom of the page counts as it
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) cur = last;
      setOn(cur);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(read); };
    read();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    addEventListener("stagechange", onScroll); // the Projects page showed another group (ProjectStage)
    return () => { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); removeEventListener("stagechange", onScroll); cancelAnimationFrame(raf); };
  }, [sections]);
  return (
    <nav className="rail" aria-label="Parts of this page">
      {sections.map(([id, name], i) => (
        <a key={id} href={`#${id}`} className={i === on ? "on" : undefined} aria-current={i === on ? "true" : undefined}>
          <span>{name}</span>
        </a>
      ))}
    </nav>
  );
}
