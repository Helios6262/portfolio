"use client";
// The four groups of projects, one at a time on a large stage (the showroom); the tabs above it choose the group.
import { useCallback, useEffect, useRef, useState } from "react";

export type StageTab = { id: string; n: string; title: string; short: string; count: number };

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
      {/* the arrow keys move between the tabs, as in any row of tabs */}
      <div className="otabs" role="tablist" aria-label="Project groups" onKeyDown={(e) => {
        const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        const i = (on + d + tabs.length) % tabs.length;
        show(i);
        (e.currentTarget.children[i] as HTMLElement | undefined)?.focus();
      }}>
        {tabs.map((t, i) => (
          <button key={t.id} id={`tab-${t.id}`} type="button" role="tab" aria-selected={i === on} aria-controls={t.id} tabIndex={i === on ? 0 : -1}
            aria-label={`${t.title}: ${t.count} ${t.count === 1 ? "project" : "projects"}`}
            className={i === on ? "on" : ""} onClick={() => show(i)}>
            <span className="otab-n">{t.n}</span>
            <b className="otab-t">{t.title}</b>
            <b className="otab-s">{t.short}</b>
            <span className="otab-c">{t.count}</span>
          </button>
        ))}
      </div>
      <div className="ogroups" ref={box}>{children}</div>
    </>
  );
}
