"use client";
// The map's moving parts: when it scrolls into view the route draws itself from place to place
// and each pin lands in turn. Pointing at a place (on the map or in the list) lights it up.
import { useEffect, useRef, useState } from "react";

export type MapPin = { id: string; name: string; country: string; line: string; x: number; y: number };

export function MapView({ title, w, h, dotsUrl, pins, arcs }: { title: string; w: number; h: number; dotsUrl: string; pins: MapPin[]; arcs: string[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  const [hot, setHot] = useState<string | null>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setOn(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className={on ? "map on" : "map"} ref={box}>
      <div className="map-head">
        <h2 className="mid">{title}</h2>
        <span className="label">{pins.length} places · {new Set(pins.map((p) => p.country)).size} countries</span>
      </div>
      <div className="map-stage" style={{ aspectRatio: `${w} / ${h}` }}>
      <img className="map-dots" src={dotsUrl} alt="" />
      <svg className="map-svg" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`Map: ${pins.map((p) => p.name).join(", ")}`}>
        {arcs.map((d, i) => (
          <path key={i} className="map-arc" d={d} pathLength={1} style={{ "--i": i } as React.CSSProperties} />
        ))}
        {pins.map((p, i) => (
          <g key={p.id} className={hot === p.id ? "map-pin hot" : "map-pin"} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`}
            style={{ "--i": i } as React.CSSProperties} onMouseEnter={() => setHot(p.id)} onMouseLeave={() => setHot(null)}>
            <circle className="map-halo" r="12" />
            <circle className="map-dot" r="4.5" />
          </g>
        ))}
      </svg>
      </div>
      <ol className="map-list">
        {pins.map((p, i) => (
          <li key={p.id} className={hot === p.id ? "hot" : undefined} style={{ "--i": i } as React.CSSProperties}
            onMouseEnter={() => setHot(p.id)} onMouseLeave={() => setHot(null)}>
            <span className="map-n">{String(i + 1).padStart(2, "0")}</span>
            <b>{p.name}</b> <span className="map-c">{p.country}</span>
            <span className="map-l">{p.line}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
