"use client";
// The four groups of projects. Side by side in most looks; in the showroom look one group at a time fills a large
// stage, and the tabs above it choose the group (the tabs are hidden in the other looks).
import { useCallback, useEffect, useRef, useState } from "react";

export type StageTab = { n: string; title: string; short: string; count: number };

export function ProjectStage({ tabs, children }: { tabs: StageTab[]; children: React.ReactNode }) {
  const [on, setOn] = useState(0);
  const box = useRef<HTMLDivElement>(null);

  // The groups are drawn by the server (the first one already carries "on"); here only the class moves. It moves
  // at once, not on the next render, so a link to a group can glide to it in the same click. The side rail hears
  // of the change (it lights the group on show).
  const show = useCallback((i: number) => {
    const kids = box.current?.children;
    if (!kids || i < 0 || i >= kids.length) return;
    Array.from(kids).forEach((k, j) => k.classList.toggle("on", j === i));
    setOn(i);
    window.dispatchEvent(new Event("stagechange"));
  }, []);

  // A link to one of the groups (a dot of the side rail, or an address such as /projects/#university) opens that
  // group first. Capture on window runs before the page's own glide to a section (SmoothScroll, on document).
  useEffect(() => {
    const ids = () => Array.from(box.current?.children ?? []).map((k) => k.id);
    const open = (hash: string) => { if (hash.length > 1) show(ids().indexOf(decodeURIComponent(hash.slice(1)))); };
    const click = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.("a");
      if (!a || !a.hash) return;
      const url = new URL(a.href, location.href);
      if (url.pathname === location.pathname && url.origin === location.origin) open(url.hash);
    };
    // The address changing to another #group on the same page (typed, or back and forward): open it and go there.
    const hash = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      const i = ids().indexOf(id);
      if (i < 0) return;
      show(i);
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "start" }));
    };
    open(location.hash);
    window.addEventListener("click", click, true);
    window.addEventListener("hashchange", hash);
    return () => { window.removeEventListener("click", click, true); window.removeEventListener("hashchange", hash); };
  }, [show]);

  return (
    <>
      <div className="otabs" role="tablist" aria-label="Project groups">
        {tabs.map((t, i) => (
          <button key={t.n} type="button" role="tab" aria-selected={i === on} className={i === on ? "on" : ""} onClick={() => show(i)}>
            <span className="otab-n">{t.n}</span>
            <b className="otab-t">{t.title}</b>
            <b className="otab-s">{t.short}</b>
            <span className="otab-c">{t.count}</span>
          </button>
        ))}
      </div>
      <div className="ogroups" ref={box}>{children}</div>
      {/* the ink of the fine frame round the window in front (ProjectOrbit): darker at the top, fading downwards */}
      <svg className="ow-defs" width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="ow-frame-ink" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#13222e" stopOpacity=".55" />
            <stop offset=".55" stopColor="#13222e" stopOpacity=".32" />
            <stop offset="1" stopColor="#13222e" stopOpacity=".14" />
          </linearGradient>
        </defs>
      </svg>
    </>
  );
}
