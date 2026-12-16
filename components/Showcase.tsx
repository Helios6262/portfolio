"use client";
// The first thing on the page: a slideshow of the things I have designed, each one live in 3D.
// A slide turns slowly (the press opens and closes on its own), then the show slides on to the next.
// Swipe or use the arrows and dots to move.
// Whoever is inside a model stays there: while one is open in full screen, or held on the page, the show waits for as
// long as they like, and no swipe, arrow or dot moves it. A while after full screen opened, one quiet line says where
// the whole project is. On the way out, the slide starts its time again.
// Only the slide in view draws; a slide's 3D only loads once it has been shown.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Model3D, type Board3D } from "@/components/Model3D";
import { SectionIcon } from "@/components/SectionIcon";

export type Slide = { href: string; kicker: string; title: string; model: string; board?: Board3D | null; poster?: string | null; distance?: number; moving?: boolean; ms: number };

// The quiet line inside a full-screen model (it shows once per model, after that slide's own time).
const NOTE = <><SectionIcon id="projects" size={15} /><span>See the full project in Projects</span></>;

export function Showcase({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  const [seen, setSeen] = useState<Set<number>>(() => new Set([0]));
  const [hover, setHover] = useState(false); // a mouse is over the show
  const [grab, setGrab] = useState(false);   // a model is being turned by hand on the page
  const [inside, setInside] = useState(-1);  // the slide whose model is open in full screen, or -1
  const [lap, setLap] = useState(0);         // restarts the current slide's time (and the dot that fills with it)
  const box = useRef<HTMLDivElement>(null);
  const n = slides.length;
  const held = hover || grab || inside >= 0;
  // Nothing moves the show while a model is open in full screen: its visitor would be thrown back onto the page.
  const go = (k: number) => {
    if (inside >= 0 || document.querySelector(".m3d.full")) return;
    const j = (k + n) % n; setI(j); setSeen((s) => (s.has(j) ? s : new Set(s).add(j)));
  };

  // Advance on a timer, unless someone is with a model or the show is off screen.
  const onScreen = useRef(true);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { onScreen.current = e.isIntersecting; });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const elapsed = useRef(0);
  useEffect(() => { elapsed.current = 0; }, [i, lap]);
  useEffect(() => {
    if (n < 2) return;
    const id = setInterval(() => {
      if (held || !onScreen.current || document.hidden || document.querySelector(".m3d.full")) return;
      elapsed.current += 250;
      if (elapsed.current >= slides[i].ms) go(i + 1);
    }, 250);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, held, n]);
  // Load the next slide's model a little before it is shown.
  useEffect(() => {
    const t = setTimeout(() => setSeen((s) => (s.has((i + 1) % n) ? s : new Set(s).add((i + 1) % n))), Math.max(0, slides[i].ms - 2500));
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i]);

  // Full screen opens and closes: the show waits meanwhile, and the slide starts its time again afterwards.
  const fullChanged = (k: number, full: boolean) => {
    setInside((cur) => (full ? k : cur === k ? -1 : cur));
    if (!full) setLap((l) => l + 1);
  };
  // Turning a model by hand on the page (a mouse, or a finger on a touch laptop: on phones and tablets the page view
  // does not take touches, a tap opens full screen). The show waits while it is held, then the slide starts again.
  const fine = useRef(true);
  useEffect(() => { fine.current = !window.matchMedia("(pointer: coarse)").matches; }, []);
  useEffect(() => {
    if (!grab) return;
    const up = () => { setGrab(false); setLap((l) => l + 1); };
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => { window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); };
  }, [grab]);

  // Swipe sideways across the show to move it (on a phone the model keeps only its tap, which opens it).
  // Not while a model is open in full screen, and not on a model that is being turned by the same finger.
  const sw = useRef<{ x: number; y: number } | null>(null);
  const s = slides[i];

  return (
    <figure
      className="show"
      ref={box}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") setHover(true); }}
      onPointerLeave={(e) => { if (e.pointerType === "mouse") setHover(false); }}
      aria-roledescription="carousel"
      aria-label="Things I have designed, in 3D"
    >
      <div
        className="show-track"
        onPointerDown={(e) => { if (fine.current && inside < 0 && (e.target as HTMLElement).closest(".model3d canvas")) setGrab(true); }}
        onTouchStart={(e) => {
          const onModel = !!(e.target as HTMLElement).closest(".model3d");
          sw.current = inside >= 0 || (e.target as HTMLElement).closest(".m3d.full") || (fine.current && onModel) ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY };
        }}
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
              <Model3D src={sl.model} board={sl.board} distance={sl.distance} poster={sl.poster} alt={`3D model: ${sl.title}`} active={k === i} autoplay={!!sl.moving} note={NOTE} noteAfter={sl.ms} onFull={(full) => fullChanged(k, full)} />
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
                <i key={k === i ? lap : -1} style={k === i ? { animationDuration: `${sl.ms}ms`, animationPlayState: held ? "paused" : "running" } : undefined} />
              </button>
            ))}
          </div>
        )}
      </figcaption>
    </figure>
  );
}
