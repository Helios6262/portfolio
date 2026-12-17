"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Rich } from "./Rich";
import { WindowInner, kindOf, type Win } from "./ProjectWindow";

// One project on its group's page: its window, and when and what it was.
export type GridItem = { win: Win; group: string; when: string };

const lockOn = (a: HTMLElement, on: boolean) => a.querySelector(".ow")?.toggleAttribute("data-lock", on);

// A group's projects as the same windows as on the Projects page's ring, standing in rows. The window under the
// pointer (or reached with the keyboard) locks on as the one in front of the ring does; on a phone, where nothing
// hovers, the window crossing the middle of the screen does. filter: the name of what the buttons filter by (car,
// type ...), when the group has them.
export function ProjectGrid({ items, filter }: { items: GridItem[]; filter: string | null }) {
  const groups = ["All", ...Array.from(new Set(items.map((it) => it.group)))];
  const [active, setActive] = useState("All");
  const [changed, setChanged] = useState(false);
  const shown = items.filter((it) => active === "All" || it.group === active);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(hover: hover)").matches) return;
    // the middle line of what is on screen: the window across it locks on (one at a time; none while a gap crosses it)
    const ws = Array.from(el.querySelectorAll<HTMLElement>(".ow"));
    let cur: HTMLElement | null = null, queued = 0;
    const pick = () => {
      queued = 0;
      const mid = window.innerHeight / 2;
      const hit = ws.find((w) => { const r = w.getBoundingClientRect(); return r.top <= mid && r.bottom >= mid; }) ?? null;
      if (hit === cur) return;
      cur?.removeAttribute("data-lock");
      hit?.setAttribute("data-lock", "");
      cur = hit;
    };
    const later = () => { if (!queued) queued = requestAnimationFrame(pick); };
    pick();
    window.addEventListener("scroll", later, { passive: true });
    window.addEventListener("resize", later);
    return () => { window.removeEventListener("scroll", later); window.removeEventListener("resize", later); cancelAnimationFrame(queued); cur?.removeAttribute("data-lock"); };
  }, [active]);

  return (
    <>
      {filter && (
        <div className="chips" role="group" aria-label={`Filter by ${filter.toLowerCase()}`}>
          {groups.map((g) => {
            const count = g === "All" ? items.length : items.filter((it) => it.group === g).length;
            return (
              <button key={g} type="button" className="chip" aria-pressed={g === active} aria-label={`${g}: ${count} ${count === 1 ? "project" : "projects"}`}
                onClick={() => { setActive(g); setChanged(true); }}>
                {g}<small>{count}</small>
              </button>
            );
          })}
        </div>
      )}
      {/* key: the rows are drawn again when the filter changes, so the windows deal in again */}
      <div className={changed ? "gws dealt" : "gws"} key={active} ref={box}>
        {shown.map(({ win: w, when }, n) => {
          const kind = kindOf(w);
          return (
            <Link
              className="gw" key={w.href} href={w.href} style={changed ? ({ "--n": n } as React.CSSProperties) : undefined}
              onPointerEnter={(e) => { if (e.pointerType === "mouse") lockOn(e.currentTarget, true); }}
              onPointerLeave={(e) => { if (e.pointerType === "mouse") lockOn(e.currentTarget, false); }}
              onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) lockOn(e.currentTarget, true); }}
              onBlur={(e) => lockOn(e.currentTarget, false)}
            >
              <span className={`ow flat ${kind}`} style={{ ["--i" as string]: n }}>
                <WindowInner w={w} kind={kind} />
              </span>
              <span className="gw-text">
                <span className="gw-k">{w.n}{w.tag ? ` · ${w.tag}` : ""}</span>
                <b className="gw-t"><Rich text={w.title} /></b>
                <span className="label gw-when"><Rich text={when} /></span>
                <span className="gw-sum"><Rich text={w.summary} /></span>
              </span>
            </Link>
          );
        })}
      </div>
    </>
  );
}
