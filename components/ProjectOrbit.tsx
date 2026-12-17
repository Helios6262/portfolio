"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Rich } from "@/components/Rich";

// One project as a window on the ring.
export type OrbitWin = {
  href: string;
  n: string;              // its number in the group: 01, 02 ...
  title: string;
  summary: string;
  tag: string | null;     // car or kind (TeR27, System ...)
  cut: string | null;     // the thing alone on a transparent background: it floats in front of the glass
  photo: string | null;   // a photograph: it fills the window
  fig: string | null;     // the project's first key number, and what it measures
  figLabel: string | null;
  model: boolean;         // has a 3D model on its page
};

// The ring, measured in window widths (--cw in the stylesheet; --cr for its reach to the sides), so the same
// numbers serve computer and phone.
const SLOTS = 5;      // windows on the ring at one time; a longer list passes through, changing at the back
const RADIUS = 1.16;  // how far the side windows stand out
const DEPTH = 2.0;    // how far away the back of the ring is
const LIFT = 0.5;     // the back of the ring sits higher, as if seen from above, so every window shows
const TURN = 52;      // degrees a window at the side turns outwards
const HOLD = 3600;    // ms a window stays in front
const STEP = 1050;    // ms to turn one place
const REST = 7000;    // ms the ring is left alone after someone turned it by hand

const mod = (v: number, n: number) => ((v % n) + n) % n;
// How long one place of turning takes: a look can slow its ring down in the stylesheet (--turn, in ms), and turns by
// hand slow down in proportion.
const turnOf = (el: HTMLElement | null) => (el && parseFloat(getComputedStyle(el).getPropertyValue("--turn"))) || STEP;

// Every window has one shape: a small line on top, a screen, and the title. The screen shows, in this order of
// preference, the project's render floating out of it, its photograph, its key number, or the window's number.
type Kind = "obj" | "pic" | "fig" | "plain";
const kindOf = (w: OrbitWin): Kind => (w.cut ? "obj" : w.photo ? "pic" : w.fig ? "fig" : "plain");

// Where window i sits when the ring stands at position a (both counted in windows).
function pose(i: number, a: number, n: number) {
  let d = mod(i - a, n);
  if (d > n / 2) d -= n;
  const slots = Math.min(n, SLOTS);
  const show = n <= SLOTS ? 1 : Math.max(0, Math.min(1, (SLOTS / 2 - Math.abs(d)) / 0.5));
  const t = (Math.max(-slots / 2, Math.min(slots / 2, d)) / slots) * Math.PI * 2;
  const near = (Math.cos(t) + 1) / 2; // 1 in front, 0 at the back
  return { x: Math.sin(t) * RADIUS, y: -(1 - near) * LIFT, z: -(1 - near) * DEPTH, turn: Math.sin(t) * TURN, side: Math.sin(t), near, show };
}

function styleOf(i: number, a: number, n: number) {
  const p = pose(i, a, n);
  return {
    transform: `translate3d(calc(var(--cr) * ${p.x.toFixed(4)}), calc(var(--cw) * ${p.y.toFixed(4)}), calc(var(--cw) * ${p.z.toFixed(4)})) rotateY(${p.turn.toFixed(2)}deg)`,
    opacity: p.show.toFixed(3),
    zIndex: String(Math.round(p.near * 100)),
    far: (1 - p.near).toFixed(3),
    side: p.side.toFixed(3), // -1 at the left of the ring, 1 at the right: what floats in front of the glass leans that way
    visibility: p.show === 0 ? "hidden" : "visible",
  };
}

// A group's projects as windows on a slowly turning ring: the one in front is large and named underneath.
// Every window has the same shape (see kindOf); the one at rest in front carries data-lock, which the looks mark
// in their own way (corners closing in on it, or the ring's fine frame drawn round its place).
// A window at the side comes forward when chosen; the one in front opens its project.
// start: the window in front at first. delay: ms before the first turn, so several rings do not move as one.
export function ProjectOrbit({ wins, label, start = 0, delay = 0 }: { wins: OrbitWin[]; label: string; start?: number; delay?: number }) {
  const n = wins.length;
  const [front, setFront] = useState(start);
  const frontRef = useRef(start);
  const pos = useRef(start);
  const root = useRef<HTMLDivElement>(null);
  const floor = useRef<HTMLSpanElement>(null);
  const frame = useRef<SVGSVGElement>(null);
  const cards = useRef<(HTMLAnchorElement | null)[]>([]);
  const raf = useRef(0);
  const still = useRef(false);  // the visitor asked for less motion
  const held = useRef({ hover: false, focus: false, drag: false, seen: false });
  const rest = useRef(0);       // no turning by itself before this time
  const dragEnd = useRef(0);    // when the last drag ended: the click that follows it is not a choice
  const grab = useRef<{ id: number; x: number; a: number; from: number; moved: boolean; t: number; px: number; v: number } | null>(null);

  // The first picture of the ring, as the server draws it. The same values on every render, so React leaves
  // the windows alone afterwards and the turning below owns their place.
  const first = useMemo(() => wins.map((_, i) => styleOf(i, start, n)), [wins, start, n]);

  const lock = useCallback((on: boolean) => {
    const f = mod(Math.round(pos.current), n);
    const rest = on && pos.current === Math.round(pos.current);
    cards.current.forEach((el, i) => { if (el) el.toggleAttribute("data-lock", rest && i === f); });
    frame.current?.toggleAttribute("data-on", rest);
  }, [n]);

  const paint = useCallback(() => {
    const a = pos.current;
    cards.current.forEach((el, i) => {
      if (!el) return;
      const s = styleOf(i, a, n);
      el.style.transform = s.transform;
      el.style.opacity = s.opacity;
      el.style.zIndex = s.zIndex;
      el.style.visibility = s.visibility;
      el.style.setProperty("--far", s.far);
      el.style.setProperty("--sx", s.side);
    });
    const f = mod(Math.round(a), n);
    if (f !== frontRef.current) { frontRef.current = f; setFront(f); }
  }, [n]);

  // glide: the ring is already moving (a finger just let go), so it only slows down instead of starting gently.
  const turnTo = useCallback((target: number, ms: number, glide = false) => {
    cancelAnimationFrame(raf.current);
    const from = pos.current, t0 = performance.now();
    if (still.current || ms <= 0) { pos.current = target; paint(); lock(true); return; }
    lock(false);
    const step = (now: number) => {
      const k = Math.max(0, Math.min(1, (now - t0) / ms));
      const e = glide ? 1 - Math.pow(1 - k, 3) : k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      pos.current = k < 1 ? from + (target - from) * e : target;
      paint();
      if (k < 1) raf.current = requestAnimationFrame(step); else lock(true);
    };
    raf.current = requestAnimationFrame(step);
  }, [paint, lock]);

  // The window in front at first is already at rest.
  useEffect(() => { lock(true); }, [lock]);

  // A turn somebody asked for: afterwards the ring waits before it moves by itself again.
  const byHand = useCallback((target: number, ms: number, glide = false) => {
    rest.current = performance.now() + REST;
    turnTo(target, ms, glide);
  }, [turnTo]);

  // Bring window i to the front the short way round.
  const bring = useCallback((i: number) => {
    const here = Math.round(pos.current);
    let d = mod(i - here, n);
    if (d > n / 2) d -= n;
    if (d !== 0 || pos.current !== here) byHand(here + d, (520 + 140 * Math.min(2, Math.abs(d))) * turnOf(root.current) / STEP);
  }, [n, byHand]);

  // Turn by itself, one place at a time, while it is on screen and nobody is holding it.
  useEffect(() => {
    const el = root.current;
    if (!el || n < 2) return;
    still.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(([e]) => {
      held.current.seen = e.isIntersecting;
      el.classList.toggle("live", e.isIntersecting);
    }, { threshold: 0.35 });
    io.observe(el);
    let timer = 0;
    const tick = () => {
      const h = held.current;
      const free = h.seen && !h.hover && !h.focus && !h.drag && !document.hidden && !still.current;
      const step = turnOf(el);
      if (free && performance.now() >= rest.current) turnTo(Math.round(pos.current) + 1, step);
      timer = window.setTimeout(tick, HOLD + step);
    };
    timer = window.setTimeout(tick, HOLD + delay);
    return () => { io.disconnect(); clearTimeout(timer); cancelAnimationFrame(raf.current); };
  }, [n, delay, turnTo]);

  // Drag or swipe sideways to turn it by hand. Up and down stays the page's scroll (touch-action: pan-y).
  // One window of turn takes about as much finger as the front window itself travels, so it follows the hand.
  const reach = () => ((floor.current?.offsetWidth || 450) / 3) * 1.3;
  const onDown = (e: React.PointerEvent) => {
    if (e.button || n < 2 || (e.target as HTMLElement).closest("button")) return;
    grab.current = { id: e.pointerId, x: e.clientX, a: pos.current, from: pos.current, moved: false, t: performance.now(), px: e.clientX, v: 0 };
  };
  const onMove = (e: React.PointerEvent) => {
    const g = grab.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.x;
    if (!g.moved) {
      if (Math.abs(dx) < 7) return;
      g.moved = true; g.a = pos.current; g.x = e.clientX;
      held.current.drag = true;
      cancelAnimationFrame(raf.current);
      lock(false);
      e.currentTarget.setPointerCapture(e.pointerId);
      return;
    }
    const now = performance.now();
    if (now > g.t) g.v = 0.7 * g.v + 0.3 * ((e.clientX - g.px) / (now - g.t));
    g.t = now; g.px = e.clientX;
    pos.current = g.a - dx / reach();
    paint();
  };
  const onUp = (e: React.PointerEvent) => {
    const g = grab.current;
    if (!g || g.id !== e.pointerId) return;
    grab.current = null;
    if (!g.moved) return;
    held.current.drag = false;
    dragEnd.current = performance.now();
    // A flick carries a little further. Any real swipe moves at least one window: a short one never springs back.
    const stale = performance.now() - g.t > 120;
    const throwBy = stale ? 0 : Math.max(-0.5, Math.min(0.5, (-g.v * 120) / reach()));
    const went = pos.current - g.from;
    let target = Math.round(pos.current + throwBy);
    if (target === Math.round(g.from) && Math.abs(went) > 0.15) target += Math.sign(went);
    byHand(target, (420 + 160 * Math.min(1, Math.abs(target - pos.current))) * turnOf(root.current) / STEP, true);
  };

  const now = wins[front] ?? wins[0];
  const kinds = useMemo(() => wins.map((w) => kindOf(w)), [wins]);
  return (
    <div
      className="orbit" ref={root} role="group" aria-roledescription="carousel" aria-label={label}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") held.current.hover = true; }}
      onPointerLeave={() => { held.current.hover = false; }}
      onFocus={(e) => { held.current.focus = (e.target as HTMLElement).matches(":focus-visible"); }}
      onBlur={() => { held.current.focus = false; }}
    >
      <div className="orbit-stage" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        <span className="orbit-floor" ref={floor} aria-hidden="true"><i /><i /></span>
        <span className="orbit-beam" aria-hidden="true" />
        {/* a fine frame round the place of the window in front, drawn from the top down both sides each time a window
            comes to rest there (looks that use it); one per ring, so nothing else repaints while it draws */}
        <svg className="orbit-frame" ref={frame} viewBox="0 0 107 137" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <path pathLength={1} d="M53.5 .5A53 4.9 0 0 1 106.5 5.4V126.9A53 9.6 0 0 1 53.5 136.5" />
          <path pathLength={1} d="M53.5 .5A53 4.9 0 0 0 .5 5.4V126.9A53 9.6 0 0 0 53.5 136.5" />
        </svg>
        {wins.map((w, i) => {
          const s = first[i];
          return (
            <Link
              key={w.href} href={w.href} draggable={false}
              ref={(el) => { cards.current[i] = el; }}
              className={`ow ${kinds[i]}`}
              style={{ transform: s.transform, opacity: s.opacity, zIndex: s.zIndex, visibility: s.visibility as "hidden" | "visible", ["--far" as string]: s.far, ["--sx" as string]: s.side, ["--i" as string]: i }}
              onClick={(e) => {
                if (performance.now() - dragEnd.current < 400) { e.preventDefault(); return; }
                if (i !== frontRef.current || pos.current !== Math.round(pos.current)) { e.preventDefault(); bring(i); }
              }}
              onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) bring(i); }}
            >
              <span className="ow-in">
                <span className="ow-face">
                  <span className="ow-top"><span>{w.n}{w.tag ? ` · ${w.tag}` : ""}</span>{w.model && <span>3D</span>}</span>
                  <span className="ow-screen">
                    {kinds[i] === "pic" && <img className="ow-pic" src={w.photo!} alt="" loading="lazy" draggable={false} />}
                    {kinds[i] === "obj" && <span className="ow-light" aria-hidden="true" />}
                    {kinds[i] === "fig" && <span className="ow-fig"><b>{w.fig}</b>{w.figLabel && <small>{w.figLabel}</small>}</span>}
                    {kinds[i] === "plain" && <b className="ow-no" aria-hidden="true">{w.n}</b>}
                  </span>
                  <span className="ow-title"><Rich text={w.title} /></span>
                </span>
                <span className="ow-veil" aria-hidden="true" />
                {kinds[i] === "obj" && <span className="ow-obj" aria-hidden="true"><img src={w.cut!} alt="" loading="lazy" draggable={false} /></span>}
                <span className="ow-lock" aria-hidden="true"><i /><i /><i /><i /></span>
              </span>
            </Link>
          );
        })}
      </div>
      <div className="orbit-cap">
        <Link className="orbit-now" href={now.href} key={now.href}>
          <b><Rich text={now.title} /></b>
          <span><Rich text={now.summary} /></span>
        </Link>
        {n > 1 && (
          <div className="orbit-arrows">
            <button type="button" aria-label="Previous project" onClick={() => byHand(Math.round(pos.current) - 1, 620 * turnOf(root.current) / STEP)}>‹</button>
            <button type="button" aria-label="Next project" onClick={() => byHand(Math.round(pos.current) + 1, 620 * turnOf(root.current) / STEP)}>›</button>
          </div>
        )}
      </div>
    </div>
  );
}
