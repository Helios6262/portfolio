"use client";
// The places map, live: drag to move, pinch or Ctrl + scroll (or the + and − buttons) to zoom.
// Each city is a hub; zoom into one (or click it) and it opens into a web of its own points.
// The map itself only moves with a CSS transform, so dragging and zooming stay smooth.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

export type MapNode = { name: string; line: string; photo?: string; x?: number; y?: number };
export type MapHub = { id: string; name: string; country: string; line: string; x: number; y: number; nodes: MapNode[]; route: boolean; heart: boolean; side: "" | "left" | "right" };
type View = { x: number; y: number; k: number };

const MAX = 8, OPEN = 2.6, FOCUS = 4.2; // R: radius of a hub's web, in screen pixels
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function MapView({ title, w, h, dotsUrl, hubs }: { title: string; w: number; h: number; dotsUrl: string; hubs: MapHub[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ bw: w, bh: h });
  const [view, setView] = useState<View>({ x: 0, y: 0, k: 1 });
  const viewRef = useRef(view);
  viewRef.current = view;
  const [on, setOn] = useState(false);
  const [moving, setMoving] = useState(false);
  const [info, setInfo] = useState<{ name: string; line: string; photo?: string } | null>(null);
  const [hint, setHint] = useState(false);
  const [focus, setFocus] = useState<string | null>(null);
  const tween = useRef(0);
  const idle = useRef<ReturnType<typeof setTimeout>>(undefined);
  const reduce = useRef(false);

  // Size of the map box in layout pixels (it never changes with the window, but read it once it exists).
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const read = () => setSize({ bw: el.clientWidth, bh: el.clientHeight });
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const r = size.bw / w;
  const small = size.bw < 520;
  const R = small ? 58 : 82; // radius of a hub's web, in screen pixels
  // The map keeps its shape: on a phone the box is taller than the map, so it starts zoomed to fill the height.
  const lh = size.bw * (h / w);
  const kMin = 1; // on a phone the map starts letterboxed in its taller box, whole, and zoom fills it
  const home = useCallback((): View => ({ k: kMin, x: (size.bw - size.bw * kMin) / 2, y: (size.bh - lh * kMin) / 2 }), [kMin, size, lh]);
  useLayoutEffect(() => { setView(home()); }, [home]);

  // Reveal: the route draws itself the first time the map comes into view.
  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = box.current;
    if (!el) return;
    if (reduce.current) { setOn(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const fix = useCallback((v: View): View => {
    const k = clamp(v.k, kMin, MAX);
    const y = lh * k >= size.bh ? clamp(v.y, size.bh - lh * k, 0) : (size.bh - lh * k) / 2;
    return { k, x: clamp(v.x, size.bw - size.bw * k, 0), y };
  }, [size, kMin, lh]);
  const touch = useCallback(() => {
    setMoving(true);
    clearTimeout(idle.current);
    idle.current = setTimeout(() => setMoving(false), 220); // let the map redraw crisp once it rests
  }, []);
  const set = useCallback((v: View) => { cancelAnimationFrame(tween.current); touch(); setView(fix(v)); }, [fix, touch]);

  // Zoom by a factor around a point of the box (in layout pixels).
  const zoomAt = useCallback((f: number, px: number, py: number) => {
    const v = viewRef.current;
    const k = clamp(v.k * f, kMin, MAX);
    const s = k / v.k;
    set({ k, x: px - (px - v.x) * s, y: py - (py - v.y) * s });
  }, [set]);

  // Glide to a view: centre and zoom move together, zoom in log space so it feels even.
  const fly = useCallback((to: View, ms = 950) => {
    const from = viewRef.current, target = fix(to);
    cancelAnimationFrame(tween.current);
    if (reduce.current) { setView(target); return; }
    const t0 = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / ms), e = ease(t);
      const k = Math.exp(Math.log(from.k) + (Math.log(target.k) - Math.log(from.k)) * e);
      // keep the screen point under the moving centre consistent
      const cx0 = (size.bw / 2 - from.x) / from.k, cy0 = (size.bh / 2 - from.y) / from.k;
      const cx1 = (size.bw / 2 - target.x) / target.k, cy1 = (size.bh / 2 - target.y) / target.k;
      const cx = cx0 + (cx1 - cx0) * e, cy = cy0 + (cy1 - cy0) * e;
      setView(fix({ k, x: size.bw / 2 - cx * k, y: size.bh / 2 - cy * k }));
      touch();
      if (t < 1) tween.current = requestAnimationFrame(step);
    };
    tween.current = requestAnimationFrame(step);
  }, [fix, size, touch]);

  const flyToHub = useCallback((hub: MapHub) => {
    setFocus(hub.id);
    setInfo({ name: hub.name, line: hub.line });
    const k = small ? 3.2 : FOCUS;
    fly({ k, x: size.bw / 2 - hub.x * r * k, y: size.bh / 2 - hub.y * r * k });
  }, [fly, r, size]);
  const whole = () => { setFocus(null); setInfo(null); fly(home()); };

  // Dragging and pinching with pointer events (mouse, pen and touch alike).
  const pts = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ d: number } | null>(null);
  const local = (e: { clientX: number; clientY: number }) => {
    const b = box.current!.getBoundingClientRect();
    return { x: (e.clientX - b.left) * (size.bw / b.width), y: (e.clientY - b.top) * (size.bh / b.height) };
  };
  const down = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("button")) return;
    box.current!.setPointerCapture(e.pointerId);
    pts.current.set(e.pointerId, local(e));
  };
  const move = (e: React.PointerEvent) => {
    const prev = pts.current.get(e.pointerId);
    if (!prev) return;
    const p = local(e);
    pts.current.set(e.pointerId, p);
    if (pts.current.size === 2) {
      const [a, b] = Array.from(pts.current.values());
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch.current) zoomAt(d / pinch.current.d, (a.x + b.x) / 2, (a.y + b.y) / 2);
      pinch.current = { d };
      return;
    }
    const v = viewRef.current;
    set({ ...v, x: v.x + p.x - prev.x, y: v.y + p.y - prev.y });
  };
  const up = (e: React.PointerEvent) => { pts.current.delete(e.pointerId); if (pts.current.size < 2) pinch.current = null; };

  // Ctrl/⌘ + scroll (and trackpad pinch, which arrives as Ctrl + scroll) zooms; plain scroll keeps scrolling the page.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let t: ReturnType<typeof setTimeout>;
    const wheel = (e: WheelEvent) => {
      if (!(e.ctrlKey || e.metaKey)) { setHint(true); clearTimeout(t); t = setTimeout(() => setHint(false), 1400); return; }
      e.preventDefault();
      const b = el.getBoundingClientRect();
      zoomAt(Math.exp(-e.deltaY * 0.01), (e.clientX - b.left) * (size.bw / b.width), (e.clientY - b.top) * (size.bh / b.height));
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => { el.removeEventListener("wheel", wheel); clearTimeout(t); };
  }, [zoomAt, size]);

  // Screen positions.
  const sx = (x: number) => x * r * view.k + view.x;
  const sy = (y: number) => y * r * view.k + view.y;
  const inBox = (x: number, y: number, m = 40) => x > -m && y > -m && x < size.bw + m && y < size.bh + m;
  const open = view.k >= Math.max(OPEN, kMin * 1.6);

  // Points of each hub: real place when far enough from the hub at this zoom, otherwise spread round it.
  const web = hubs.map((hub) => {
    const hx = sx(hub.x), hy = sy(hub.y);
    const loose = hub.nodes.filter((n) => n.x == null || Math.hypot(sx(n.x) - hx, sy(n.y!) - hy) < R * 0.75);
    const pos = hub.nodes.map((n) => {
      const li = loose.indexOf(n);
      if (li < 0) return { n, x: sx(n.x!), y: sy(n.y!) };
      const a = -Math.PI / 2 + (li * 2 * Math.PI) / loose.length + (loose.length === 2 ? Math.PI / 4 : 0);
      return { n, x: hx + R * Math.cos(a), y: hy + R * Math.sin(a) };
    });
    return { hub, hx, hy, pos };
  });

  // Route between hubs, lifted like flights (map coordinates, so it moves with the map).
  const stops = hubs.filter((x) => x.route);
  const arcs = stops.slice(1).map((b, i) => {
    const a = stops[i];
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    return `M${a.x} ${a.y}Q${(a.x + b.x) / 2} ${(a.y + b.y) / 2 - Math.max(10, d * 0.28)} ${b.x} ${b.y}`;
  });

  return (
    <div className={`map${focus ? " focused" : ""}${on ? " on" : ""}${open ? " open" : ""}${small && view.k < 1.8 ? " far" : ""}`}>
      <div className="map-head">
        <h2 className="mid">{title}</h2>
        <span className="label">{hubs.length} places · {hubs.reduce((s, x) => s + x.nodes.length, 0)} points · {new Set(hubs.map((p) => p.country)).size} countries</span>
      </div>
      <div
        className="map-stage"
        ref={box}
        style={{ aspectRatio: `${w} / ${h}`, touchAction: view.k > kMin * 1.02 ? "none" : "pan-y" }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onDoubleClick={(e) => { const p = local(e); zoomAt(2, p.x, p.y); }}
        role="application"
        aria-label={`Map: ${hubs.map((p) => p.name).join(", ")}. Drag to move, use the buttons to zoom.`}
      >
        <div className={moving ? "map-layer moving" : "map-layer"} style={{ width: size.bw, height: lh, transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})` }}>
          <img className="map-dots" src={dotsUrl} alt="" draggable={false} />
          <svg className="map-route" viewBox={`0 0 ${w} ${h}`} aria-hidden="true" style={{ strokeWidth: 1.6 / view.k / r }}>
            {arcs.map((d, i) => <path key={i} className="map-arc" d={d} pathLength={1} style={{ "--i": i } as React.CSSProperties} />)}
          </svg>
        </div>

        {/* The webs: lines from each open hub to its points */}
        <svg className="map-web" aria-hidden="true">
          {web.map(({ hub, hx, hy, pos }) =>
            pos.map(({ n, x, y }) => (
              <line key={hub.id + n.name} x1={hx} y1={hy} x2={x} y2={y} className={open && inBox(hx, hy, 120) && (!focus || focus === hub.id) ? "show" : undefined} />
            )),
          )}
        </svg>

        {web.map(({ hub, hx, hy, pos }, i) => (
          <div key={hub.id}>
            {pos.map(({ n, x, y }, j) => (
              <button
                key={n.name}
                type="button"
                className={`map-node${open && inBox(hx, hy, 120) && (!focus || focus === hub.id) ? " show" : ""}${x > size.bw * 0.72 ? " left" : ""}`}
                style={{ transform: `translate(${x}px, ${y}px)`, "--j": j } as React.CSSProperties}
                onMouseEnter={() => setInfo(n)}
                onFocus={() => setInfo(n)}
                onClick={() => setInfo(n)}
                tabIndex={open ? 0 : -1}
              >
                <i aria-hidden="true" className={n.photo ? "has-photo" : undefined} />
                <span>{n.name}</span>
              </button>
            ))}
            {inBox(hx, hy) && (
              <button
                type="button"
                className={`map-hub${focus === hub.id ? " hot" : focus ? " dim" : ""}${hub.heart ? " heart" : ""}${(view.k < OPEN && hub.side ? hub.side === "left" : hx > size.bw * 0.72) ? " left" : ""}`}
                style={{ transform: `translate(${hx}px, ${hy}px)`, "--i": i } as React.CSSProperties}
                onClick={() => flyToHub(hub)}
                onMouseEnter={() => setInfo({ name: hub.name, line: hub.line })}
                aria-label={`${hub.name}, ${hub.country}: zoom in`}
              >
                <i className="map-halo" aria-hidden="true" />
                <i className="map-dot" aria-hidden="true" />
                <span>{hub.name}</span>
              </button>
            )}
          </div>
        ))}

        <div className="map-tools">
          <button type="button" aria-label="Zoom in" onClick={() => zoomAt(1.8, size.bw / 2, size.bh / 2)}>+</button>
          <button type="button" aria-label="Zoom out" onClick={() => zoomAt(1 / 1.8, size.bw / 2, size.bh / 2)}>−</button>
          {view.k > kMin * 1.02 && <button type="button" className="wide" onClick={whole}>Whole map</button>}
        </div>
        <div className={info ? "map-info show" : "map-info"} aria-live="polite">
          {info && <>{info.photo && <img src={info.photo} alt="" />}<div><b>{info.name}</b><span>{info.line}</span></div></>}
        </div>
        <span className={hint ? "map-hint show" : "map-hint"}>Hold Ctrl (⌘ on Mac) and scroll to zoom · drag to move</span>
      </div>
      {/* On a phone the card sits under the map, so it never covers the points */}
      <div className={info ? "map-info-out show" : "map-info-out"} aria-hidden="true">
        {info && <>{info.photo && <img src={info.photo} alt="" />}<div><b>{info.name}</b><span>{info.line}</span></div></>}
      </div>
      <ol className="map-list">
        {hubs.map((p, i) => (
          <li key={p.id} className={focus === p.id ? "hot" : undefined} style={{ "--i": i } as React.CSSProperties}>
            <button type="button" onClick={() => flyToHub(p)}>
              <span className="map-n">{String(i + 1).padStart(2, "0")}</span>
              <b>{p.name}{p.heart && <span className="map-heart" aria-label="close to my heart"> ♥</span>}</b> <span className="map-c">{p.country}</span>
              <span className="map-l">{p.nodes.map((n) => n.name.replace(/^\[|\]$/g, "")).join(" · ")}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
