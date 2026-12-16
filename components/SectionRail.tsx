"use client";
// The dot rail on the right of the front page (computers with room beside the 1024px layout):
// one dot per section, the current one grows, the name shows on hover. Clicks glide there (SmoothScroll).
import { useEffect, useState } from "react";

const SECTIONS: [string, string][] = [
  ["top", "Top"],
  ["projects", "Projects"],
  ["map", "Places"],
  ["about", "About"],
  ["experience", "Experience"],
  ["education", "Education"],
  ["results", "Results"],
  ["shelf", "Shelf"],
  ["away", "Away"],
  ["contact", "Contact"],
];

export function SectionRail() {
  const [on, setOn] = useState(0);
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const line = innerHeight * 0.4;
      let cur = 0;
      SECTIONS.forEach(([id], i) => {
        if (id === "top") return;
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < line) cur = i;
      });
      // the last section can be too short to reach the line: the bottom of the page counts as it
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) cur = SECTIONS.length - 1;
      setOn(cur);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(read); };
    read();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, []);
  return (
    <nav className="rail" aria-label="Sections of this page">
      {SECTIONS.map(([id, name], i) => (
        <a key={id} href={`#${id}`} className={i === on ? "on" : undefined} aria-current={i === on ? "true" : undefined}>
          <span>{name}</span>
        </a>
      ))}
    </nav>
  );
}
