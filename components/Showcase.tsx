"use client";
// The first thing on the page: a slideshow of the things I have designed, each one live in 3D.
// A slide turns slowly (the press opens and closes on its own), then the show slides on to the next.
// Swipe or use the arrows and dots to move; touching a model, or opening it full screen, holds the show.
// Only the slide in view draws; a slide's 3D only loads once it has been shown.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Model3D, type Board3D } from "@/components/Model3D";

export type Slide = { href: string; kicker: string; title: string; model: string; board?: Board3D | null; poster?: string | null; distance?: number; moving?: boolean; ms: number };

export function Showcase({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  const [seen, setSeen] = useState<Set<number>>(() => new Set([0]));
  const [hold, setHold] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const n = slides.length;
  const go = (k: number) => { const j = (k + n) % n; setI(j); setSeen((s) => (s.has(j) ? s : new Set(s).add(j))); };

  // Advance on a timer, unless someone is holding a model or the show is off screen.
  const onScreen = useRef(true);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { onScreen.current = e.isIntersecting; });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const elapsed = useRef(0);
  useEffect(() => { elapsed.current = 0; }, [i]);
  useEffect(() => {
    if (n < 2) return;
    const id = setInterval(() => {
      if (hold || !onScreen.current || document.hidden || document.querySelector(".m3d.full")) return;
      elapsed.current += 250;
      if (elapsed.current >= slides[i].ms) go(i + 1);
    }, 250);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, hold, n]);
  // Load the next slide's model a little before it is shown.
  useEffect(() => {
    const t = setTimeout(() => setSeen((s) => (s.has((i + 1) % n) ? s : new Set(s).add((i + 1) % n))), Math.max(0, slides[i].ms - 2500));
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i]);

  // Swipe sideways on the caption bar or the dots (the model itself keeps its own touch: tap opens it).
  const sw = useRef<{ x: number; y: number } | null>(null);
  const s = slides[i];

  return (
    <figure
      className="show"
      ref={box}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") setHold(true); }}
      onPointerLeave={(e) => { if (e.pointerType === "mouse") setHold(false); }}
      aria-roledescription="carousel"
      aria-label="Things I have designed, in 3D"
    >
      <div
        className="show-track"
        onTouchStart={(e) => { sw.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
        onTouchEnd={(e) => {
          const a = sw.current; sw.current = null;
          if (!a) return;
          const dx = e.changedTouches[0].clientX - a.x, dy = e.changedTouches[0].clientY - a.y;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) { e.preventDefault(); go(i + (dx < 0 ? 1 : -1)); }
        }}
      >
        {slides.map((sl, k) => (
          <div key={sl.href + k} className={`show-slide${k === i ? " on" : ""}${k === (i - 1 + n) % n ? " prev" : ""}`} aria-hidden={k !== i} role="group" aria-roledescription="slide" aria-label={`${k + 1} of ${n}: ${sl.title}`}>
            {seen.has(k) ? (
              <Model3D src={sl.model} board={sl.board} distance={sl.distance} poster={sl.poster} alt={`3D model: ${sl.title}`} active={k === i} autoplay={!!sl.moving} />
            ) : (
              <div className="model3d">{sl.poster && <img className="model3d-poster" src={sl.poster} alt="" />}</div>
            )}
          </div>
        ))}
        {n > 1 && (
          <>
            <button type="button" className="show-arrow l" onClick={() => go(i - 1)} aria-label="Previous">‹</button>
            <button type="button" className="show-arrow r" onClick={() => go(i + 1)} aria-label="Next">›</button>
          </>
        )}
      </div>
      <figcaption className="show-cap">
        <Link href={s.href} key={i} className="show-link">
          <span className="label">{s.kicker}</span>
          <b>{s.title} <span aria-hidden="true">→</span></b>
        </Link>
        {n > 1 && (
          <div className="show-dots" role="tablist" aria-label="Choose a design">
            {slides.map((sl, k) => (
              <button key={k} type="button" role="tab" aria-selected={k === i} aria-label={sl.title} className={k === i ? "on" : ""} onClick={() => go(k)}>
                <i style={k === i ? { animationDuration: `${sl.ms}ms`, animationPlayState: hold ? "paused" : "running" } : undefined} />
              </button>
            ))}
          </div>
        )}
      </figcaption>
    </figure>
  );
}
