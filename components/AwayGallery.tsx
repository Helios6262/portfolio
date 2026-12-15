"use client";
// The /away/ page: a numbered list of hobbies on the left, and a wall of that hobby's photos and clips on the right.
// - Choosing a hobby deals its wall in, tile by tile. The address follows (/away/#sailing), so a link can open one.
// - Clips play silently on the wall while on screen; "Pause the clips" stops them all.
// - Any tile opens full screen: it grows out of its own place on the wall. Clips play there with sound.
//   Arrows, the keyboard (← → Esc) and a swipe move through the hobby.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { AwayGroup, AwayItem } from "@/content/site";
import { LoopVideo } from "@/components/LoopVideo";
import { Rich } from "@/components/Rich";

const SHOWN = 9; // tiles before the "+N" tile

// The wall's rhythm: which tiles span two columns or two rows (repeats every 9).
const SPAN = ["s22", "", "r2", "", "", "c2", "", "r2", ""];

export function AwayGallery({ groups }: { groups: AwayGroup[] }) {
  const [gi, setGi] = useState(0);
  const [all, setAll] = useState(false);
  const [paused, setPaused] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const [dealt, setDealt] = useState(false); // false on first paint, so the page fade-in is not doubled
  const g = groups[gi];

  // Open the hobby named in the address, and keep the address in step.
  useEffect(() => {
    const pick = () => {
      const i = groups.findIndex((x) => `#${x.id}` === window.location.hash);
      if (i >= 0) setGi(i);
    };
    pick();
    // Arriving from a hobby tile: start at the top of the page, with that hobby open.
    window.scrollTo(0, 0);
    window.addEventListener("hashchange", pick);
    return () => window.removeEventListener("hashchange", pick);
  }, [groups]);
  const choose = (i: number) => {
    if (i === gi) return;
    setGi(i);
    setAll(false);
    setDealt(true);
    history.replaceState(null, "", `#${groups[i].id}`);
  };

  // The marker beside the list slides to the chosen hobby.
  const list = useRef<HTMLOListElement>(null);
  const [mark, setMark] = useState<{ top: number; height: number } | null>(null);
  useLayoutEffect(() => {
    const el = list.current?.querySelectorAll<HTMLElement>(":scope > li")[gi];
    if (el) setMark({ top: el.offsetTop, height: el.offsetHeight });
  }, [gi]);

  const items = g.items;
  const visible = all || items.length <= SHOWN ? items : items.slice(0, SHOWN - 1);
  const extra = items.length - visible.length;

  return (
    <div className="dr">
      <aside className="dr-side">
        <ol className="dr-list" ref={list}>
          {mark && <span className="dr-mark" aria-hidden="true" style={{ transform: `translateY(${mark.top}px)`, height: mark.height }} />}
          {groups.map((x, i) => (
            <li key={x.id}>
              <button type="button" className={i === gi ? "on" : undefined} aria-current={i === gi ? "true" : undefined} onClick={() => choose(i)}>
                <span className="dr-n">{String(i + 1).padStart(2, "0")}</span>
                <span className="dr-t">{x.title}</span>
                {x.items.length > 0 && <span className="dr-c">{x.items.length}</span>}
              </button>
              <div className="dr-tags">{x.tags.map((t) => <span key={t}>{t}</span>)}</div>
            </li>
          ))}
        </ol>
        <p className="dr-note label">Every picture opens. Clips play with sound when you open them.</p>
        <button type="button" className="btn small dr-pause" aria-pressed={paused} onClick={() => setPaused(!paused)}>
          {paused ? "▶ Play the clips" : "❚❚ Pause the clips"}
        </button>
      </aside>

      <section className="dr-wall-wrap" aria-label={g.title}>
        <div className="dr-cap">
          <h2 className="small">{g.title}</h2>
          <p><Rich text={g.caption} /></p>
        </div>
        <div className={dealt ? "dr-wall dealt" : "dr-wall"} key={g.id + (all ? "-all" : "")}>
          {items.length === 0 &&
            g.wanted.map((w, n) => (
              <div key={w} className={`dr-tile ph-box ${SPAN[n % SPAN.length]}`} style={{ "--n": n } as React.CSSProperties}>
                <span className="hint">{w}</span>
              </div>
            ))}
          {visible.map((it, n) => (
            <button
              key={it.src}
              type="button"
              className={`dr-tile ${SPAN[n % SPAN.length]}`}
              style={{ "--n": n } as React.CSSProperties}
              onClick={(e) => { lastTile.current = e.currentTarget; setOpen(n); }}
              aria-label={it.caption ?? (it.kind === "clip" ? "Open clip" : "Open photo")}
            >
              {it.kind === "clip" ? (
                <LoopVideo src={it.src} poster={it.poster} paused={paused} />
              ) : (
                <img src={it.src} alt="" loading="lazy" />
              )}
              {it.kind === "clip" && it.sound && <span className="dr-badge">♪ With sound</span>}
              {it.caption && <span className="dr-tcap">{it.caption}</span>}
            </button>
          ))}
          {extra > 0 && (
            <button type="button" className="dr-tile dr-more" style={{ "--n": visible.length } as React.CSSProperties} onClick={() => { setAll(true); setDealt(true); }}>
              +{extra}
            </button>
          )}
        </div>
      </section>

      {open !== null && createPortal(<Viewer items={items} start={open} from={lastTile.current} onClose={() => setOpen(null)} />, document.body)}
    </div>
  );
}

// Remembers which tile was clicked, so the viewer can grow out of it and shrink back into it.
const lastTile: { current: HTMLElement | null } = { current: null };

function Viewer({ items, start, from, onClose }: { items: AwayItem[]; start: number; from: HTMLElement | null; onClose: () => void }) {
  const [i, setI] = useState(start);
  const [closing, setClosing] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const it = items[i];
  const go = useCallback((d: number) => setI((x) => (x + d + items.length) % items.length), [items.length]);

  // FLIP: start the picture exactly over its tile, then let it glide to the middle of the screen.
  const flip = useCallback((reverse: boolean) => {
    const el = stage.current?.querySelector<HTMLElement>(".dr-media");
    if (!el || !from) return null;
    const fit = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--fit")) || 1;
    const a = from.getBoundingClientRect(), b = el.getBoundingClientRect();
    if (!b.width || !b.height) return null;
    const dx = (a.left + a.width / 2 - (b.left + b.width / 2)) / fit;
    const dy = (a.top + a.height / 2 - (b.top + b.height / 2)) / fit;
    const s = Math.max(a.width / b.width, a.height / b.height);
    const frames = [
      { transform: `translate(${dx}px, ${dy}px) scale(${s})`, opacity: 0.6 },
      { transform: "none", opacity: 1 },
    ];
    return el.animate(reverse ? frames.reverse() : frames, { duration: reverse ? 320 : 480, easing: "cubic-bezier(.16,1,.3,1)", fill: "both" });
  }, [from]);

  useLayoutEffect(() => { if (i === start) flip(false); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const close = useCallback(() => {
    if (closing) return;
    setClosing(true);
    const anim = i === start ? flip(true) : null;
    const done = () => onClose();
    if (anim) anim.finished.then(done, done);
    else setTimeout(done, 250);
  }, [closing, flip, i, start, onClose]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", key);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", key); document.body.style.overflow = prev; };
  }, [close, go]);

  // Swipe on touch screens.
  const touch = useRef<number | null>(null);

  return (
    <div
      className={closing ? "dr-viewer closing" : "dr-viewer"}
      data-lenis-prevent
      role="dialog"
      aria-modal="true"
      aria-label={it.caption ?? "Photo"}
      onClick={(e) => { if (e.target === e.currentTarget || (e.target as HTMLElement).classList.contains("dr-stage")) close(); }}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const d = e.changedTouches[0].clientX - touch.current;
        if (Math.abs(d) > 50) go(d < 0 ? 1 : -1);
        touch.current = null;
      }}
    >
      <div className="dr-stage" ref={stage}>
        <div className="dr-media" key={it.src}>
          {it.kind === "clip" ? (
            <video src={it.src} poster={it.poster} controls autoPlay playsInline loop={!it.sound} muted={!it.sound} />
          ) : (
            <img src={it.src} alt={it.caption ?? ""} />
          )}
        </div>
      </div>
      <div className="dr-bar">
        <span className="label">{i + 1} / {items.length}</span>
        {it.caption && <span className="dr-vcap">{it.caption}</span>}
      </div>
      {items.length > 1 && (
        <>
          <button type="button" className="dr-arrow prev" aria-label="Previous" onClick={() => go(-1)}>‹</button>
          <button type="button" className="dr-arrow next" aria-label="Next" onClick={() => go(1)}>›</button>
        </>
      )}
      <button type="button" className="dr-close" aria-label="Close" onClick={close}>×</button>
    </div>
  );
}
