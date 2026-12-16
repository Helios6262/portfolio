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
      sections.forEach(([id], i) => {
        if (id === "top") return;
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < line) cur = i;
      });
      // the last block can be too short to reach the line: the bottom of the page counts as it
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) cur = sections.length - 1;
      setOn(cur);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(read); };
    read();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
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
