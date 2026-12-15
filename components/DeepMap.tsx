"use client";
// The places map, like a nervous system: each place is a cell, its own points hang off it on glowing fibres,
// and the route between places is the axon that joins them. You can fly from the world at night all the way
// down to the street web around each point. Pictures come from public/map/deep (scripts/map/render.mjs) and are
// drawn on one canvas, loaded only when you zoom near them. Drag to move; pinch, Ctrl + scroll, double click
// or + / − to zoom; tap a place or a chip to fly there.
import { isScrolling } from "@/lib/scrolling";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { perKm, latOf, lonOf } from "@/lib/merc";

export type DNode = { name: string; line: string; photo?: string; x: number; y: number; lat: number; lon: number };
export type DHub = DNode & { id: string; country: string; tz: string; route: boolean; heart: boolean; side: "" | "left" | "right"; nodes: DNode[] };
export type DLayer = { id: string; level: string; z: number; x0: number; y0: number; x1: number; y1: number; px: number; h: number };
type View = { x: number; y: number; k: number };
type Sel = { hub: number; node: number | null } | null;
// A picture and its smaller copies (@2 half, @4 quarter, from scripts/map/mips.py): the map loads the size it needs.
type Pic = { ready: number; lv: Record<number, { img: HTMLImageElement; ok: boolean }> };

const MAX_K = 14000;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const GOLD = "255,196,110", PINK = "255,143,163";
const fmtLat = (v: number) => `${Math.abs(v).toFixed(2)}° ${v >= 0 ? "N" : "S"}`;
const fmtLon = (v: number) => `${Math.abs(v).toFixed(2)}° ${v >= 0 ? "E" : "W"}`;

// The smoothest path between two views: zoom out, travel, zoom in (van Wijk and Nuij; the same as d3-zoom).
function zoomPath(p0: number[], p1: number[], rho = 1.35) {
  const [ux0, uy0, w0] = p0, [ux1, uy1, w1] = p1;
  const dx = ux1 - ux0, dy = uy1 - uy0, d2 = dx * dx + dy * dy, r2 = rho * rho, r4 = r2 * r2;
  if (d2 < 1e-12) {
    const S = Math.log(w1 / w0) / rho;
    return { S: Math.abs(S), at: (t: number) => [ux0 + t * dx, uy0 + t * dy, w0 * Math.exp(rho * t * S)] };
  }
  const d1 = Math.sqrt(d2);
  const b0 = (w1 * w1 - w0 * w0 + r4 * d2) / (2 * w0 * r2 * d1), b1 = (w1 * w1 - w0 * w0 - r4 * d2) / (2 * w1 * r2 * d1);
  const q0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0), q1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1);
  const S = (q1 - q0) / rho;
  return {
    S,
    at: (t: number) => {
      const s = t * S, c0 = Math.cosh(q0);
      const u = (w0 / (r2 * d1)) * (c0 * Math.tanh(rho * s + q0) - Math.sinh(q0));
      return [ux0 + u * dx, uy0 + u * dy, (w0 * c0) / Math.cosh(rho * s + q0)];
    },
  };
}

export function DeepMap({ title, w, h, layers, hubs }: { title: string; w: number; h: number; layers: DLayer[]; hubs: DHub[] }) {
  const box = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const hud = useRef<{ exp: HTMLElement | null; bar: HTMLElement | null; dist: HTMLElement | null; place: HTMLElement | null; where: HTMLElement | null }>({ exp: null, bar: null, dist: null, place: null, where: null });
  const pinEls = useRef<(HTMLButtonElement | null)[]>([]);
  const chipRow = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ bw: 864, bh: 500 });
  const sizeRef = useRef(size);
  sizeRef.current = size;
  const view = useRef<View>({ x: 0, y: 0, k: 1 });
  const [sel, setSel] = useState<Sel>(null);
  const selRef = useRef<Sel>(null);
  selRef.current = sel;
  const [away, setAway] = useState(false); // not at the whole-world view
  const [full, setFull] = useState(false);
  const [hint, setHint] = useState(false);
  const [how, setHow] = useState(false);
  const fly = useRef<{ t0: number; ms: number; at: (t: number) => number[] } | null>(null);
  const glide = useRef<{ vx: number; vy: number } | null>(null);
  // Smooth zoom (wheel notches, double clicks, keys): the zoom eases towards k around the point px, py.
  const ease0 = useRef<{ k: number; px: number; py: number } | null>(null);
  const [coarse, setCoarse] = useState(false);
  const fullRef = useRef(false);
  fullRef.current = full;
  const coarseRef = useRef(false);
  coarseRef.current = coarse;
  const dirty = useRef(true);
  const visible = useRef(false);
  const t0 = useRef(0); // when the map first came into view (the intro)
  const reduce = useRef(false);
  const imgs = useRef(new Map<string, Pic>());
  const prefetch = useRef<((cx: number, cy: number, k: number) => void) | null>(null);

  // Flat list of every point, for pins and chips: hubs first, each followed by its nodes.
  const pins = hubs.flatMap((hb, hi) => [{ hub: hi, node: null as number | null, p: hb as DNode }, ...hb.nodes.map((n, ni) => ({ hub: hi, node: ni as number | null, p: n }))]);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const read = () => setSize({ bw: el.clientWidth, bh: el.clientHeight });
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const b = size.bw / w; // layout px per frame unit at k = 1
  const kMin = 1; // the whole world fits the width; on a phone it sits in its tall box with night above and below
  const fix = useCallback((v: View): View => {
    const { bw, bh } = sizeRef.current, bb = bw / w;
    const k = clamp(v.k, 1, MAX_K), s = bb * k;
    const x = w * s >= bw ? clamp(v.x, bw - w * s, 0) : (bw - w * s) / 2;
    const y = h * s >= bh ? clamp(v.y, bh - h * s, 0) : (bh - h * s) / 2;
    return { x, y, k };
  }, [w, h]);
  // Whole map: centred on the route between the places.
  const home = useCallback((): View => {
    const { bw, bh } = sizeRef.current, bb = bw / w;
    const cover = bh / (h * bb);
    const k = cover <= 1.15 ? Math.max(1, cover) : 1; // fill the box when it nearly fits, else show the whole width
    const cx = (Math.min(...hubs.map((p) => p.x)) + Math.max(...hubs.map((p) => p.x))) / 2;
    const cy = (Math.min(...hubs.map((p) => p.y)) + Math.max(...hubs.map((p) => p.y))) / 2;
    return fix({ k, x: bw / 2 - cx * bb * k, y: bh / 2 - cy * bb * k });
  }, [fix, hubs, w, h]);
  // First size: the whole map. Later sizes (full screen and back): keep the same centre and zoom.
  const prevSize = useRef<{ bw: number; bh: number } | null>(null);
  useLayoutEffect(() => {
    const ps = prevSize.current;
    prevSize.current = size;
    if (!ps) { view.current = home(); dirty.current = true; return; }
    const v = view.current, s0 = (ps.bw / w) * v.k;
    const cx = (ps.bw / 2 - v.x) / s0, cy = (ps.bh / 2 - v.y) / s0;
    const s1 = (size.bw / w) * v.k;
    view.current = fix({ k: v.k, x: size.bw / 2 - cx * s1, y: size.bh / 2 - cy * s1 });
    dirty.current = true;
  }, [home, size, fix, w]);

  const setView = useCallback((v: View) => {
    view.current = fix(v);
    dirty.current = true;
    const hv = home();
    const isAway = Math.abs(view.current.k / hv.k - 1) > 0.02 || Math.abs(view.current.x - hv.x) > 4 || Math.abs(view.current.y - hv.y) > 4;
    setAway((a) => (a === isAway ? a : isAway));
  }, [fix, home]);

  // Fly to a centre (frame units) and a zoom.
  const flyTo = useCallback((cx: number, cy: number, k: number) => {
    const { bw, bh } = sizeRef.current, bb = bw / w;
    glide.current = null;
    const v = view.current;
    const target = fix({ k, x: bw / 2 - cx * bb * k, y: bh / 2 - cy * bb * k });
    const tcx = (bw / 2 - target.x) / (bb * target.k), tcy = (bh / 2 - target.y) / (bb * target.k);
    if (reduce.current) { setView(target); return; }
    const p = zoomPath([(bw / 2 - v.x) / (bb * v.k), (bh / 2 - v.y) / (bb * v.k), bw / (bb * v.k)], [tcx, tcy, bw / (bb * target.k)]);
    fly.current = { t0: performance.now(), ms: clamp(p.S * 520, 700, 3400), at: p.at };
    prefetch.current?.(tcx, tcy, target.k);
    dirty.current = true;
  }, [fix, setView, w]);

  // Zoom that frames a place: a hub shows all its points, a point shows its streets.
  const kFor = useCallback((s: NonNullable<Sel>) => {
    const { bw, bh } = sizeRef.current, bb = bw / w;
    const hb = hubs[s.hub];
    if (s.node != null) {
      // about 1.6 km across the short side of the box
      const n = hb.nodes[s.node];
      const fpk = perKm(n.lat);
      return Math.min(bw, bh) / (1.6 * fpk * bb);
    }
    const pts = [hb, ...hb.nodes];
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
    const spanX = Math.max(...xs) - Math.min(...xs), spanY = Math.max(...ys) - Math.min(...ys);
    const fpk = perKm(hb.lat);
    const minSpan = 5 * fpk; // never closer than 5 km across
    const k = Math.min((bw * 0.62) / (Math.max(spanX, minSpan) * bb), (bh * 0.55) / (Math.max(spanY, minSpan * 0.6) * bb));
    return k;
  }, [hubs, w]);
  const centreOf = (s: NonNullable<Sel>) => {
    const hb = hubs[s.hub];
    if (s.node != null) return [hb.nodes[s.node].x, hb.nodes[s.node].y];
    const pts = [hb, ...hb.nodes];
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
    return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
  };
  const go = useCallback((s: NonNullable<Sel>) => {
    setSel(s);
    const [cx, cy] = centreOf(s);
    flyTo(cx, cy, kFor(s));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flyTo, kFor]);
  const whole = () => { setSel(null); const v = home(); const { bw, bh } = sizeRef.current, bb = bw / w; flyTo((bw / 2 - v.x) / (bb * v.k), (bh / 2 - v.y) / (bb * v.k), v.k); };
  const zoomBy = (f: number, px?: number, py?: number) => {
    const { bw, bh } = sizeRef.current;
    const v = view.current, X0 = px ?? bw / 2, Y0 = py ?? bh / 2;
    const k = clamp(v.k * f, kMin, MAX_K), s = k / v.k;
    if (px == null && !reduce.current) {
      const bb = bw / w;
      flyTo((X0 - v.x) / (bb * v.k), (Y0 - v.y) / (bb * v.k), k);
      return;
    }
    fly.current = null; glide.current = null;
    if (reduce.current) { setView({ k, x: X0 - (X0 - v.x) * s, y: Y0 - (Y0 - v.y) * s }); return; }
    ease0.current = { k: clamp((ease0.current?.k ?? v.k) * f, kMin, MAX_K), px: X0, py: Y0 };
    dirty.current = true;
  };

  // The active chip scrolls into view.
  useEffect(() => {
    const row = chipRow.current;
    if (!row || !sel) return;
    const i = pins.findIndex((p) => p.hub === sel.hub && p.node === sel.node);
    const el = row.children[i] as HTMLElement | undefined;
    if (el) row.scrollTo({ left: el.offsetLeft - row.clientWidth / 2 + el.clientWidth / 2, behavior: reduce.current ? "auto" : "smooth" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel]);

  // The drawing loop: runs only while the map is on screen.
  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canvas = cv.current!, ctx = canvas.getContext("2d")!;
    let raf = 0, last = 0, lastPaint = 0;
    const order = layers.slice().sort((a, c) => a.z - c.z);
    // Load the copy a picture needs at this zoom (1 = full, 2 = half, 4 = quarter); draw the best one ready.
    const get = (L: DLayer, f: number) => {
      let e = imgs.current.get(L.id);
      if (!e) { e = { ready: 0, lv: {} }; imgs.current.set(L.id, e); }
      if (!e.lv[f]) {
        const img = new Image();
        img.decoding = "async";
        const slot = { img, ok: false };
        e.lv[f] = slot;
        const entry = e;
        img.onload = () => { (img.decode ? img.decode() : Promise.resolve()).catch(() => {}).then(() => {
          slot.ok = true; if (!entry.ready) entry.ready = performance.now(); dirty.current = true;
        }); };
        img.src = `/map/deep/${L.id}${f > 1 ? `@${f}` : ""}.webp`;
      }
      return e;
    };
    // At the start of a flight, ask for the pictures of where it lands, so they are there on arrival.
    prefetch.current = (cx, cy, k) => {
      const { bw } = sizeRef.current, dpr = Math.min(2.5, window.devicePixelRatio || 1), s = (bw / w) * k;
      for (const L of order) {
        if (cx < L.x0 || cx > L.x1 || cy < L.y0 || cy > L.y1) continue;
        const ratio = (s * dpr) / (L.px / (L.x1 - L.x0));
        if (ratio >= 0.09 && ratio < 12) get(L, ratio < 0.3 ? 4 : ratio < 0.6 ? 2 : 1);
      }
    };
    const best = (e: Pic, f: number) => {
      for (const g of [f, ...[1, 2, 4].filter((x) => x !== f).sort((a, c) => Math.abs(a - f) - Math.abs(c - f))]) if (e.lv[g]?.ok) return e.lv[g].img;
      return null;
    };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible.current) return;
      // On the page (not full screen): no drawing while the page scrolls, and a phone breathes at 30 frames a second.
      if (!fullRef.current && !fly.current && !glide.current && !ease0.current) {
        if (isScrolling()) return;
        if (coarseRef.current && !dirty.current && now - lastPaint < 30) return;
      }
      lastPaint = now;
      const { bw, bh } = sizeRef.current, bb = bw / w;
      // camera: flight, or the glide after a drag
      if (fly.current) {
        const f = fly.current, t = clamp((now - f.t0) / f.ms, 0, 1);
        const [cx, cy, vw] = f.at(ease(t));
        const k = bw / (vw * bb);
        view.current = fix({ k, x: bw / 2 - cx * bb * k, y: bh / 2 - cy * bb * k });
        if (t >= 1) { fly.current = null; setView(view.current); }
        dirty.current = true;
      } else if (ease0.current) {
        const z = ease0.current, v = view.current;
        const k = Math.abs(z.k / v.k - 1) < 0.003 ? z.k : v.k * Math.pow(z.k / v.k, 0.22), s = k / v.k;
        setView({ k, x: z.px - (z.px - v.x) * s, y: z.py - (z.py - v.y) * s });
        if (k === z.k) ease0.current = null;
      } else if (glide.current) {
        const g = glide.current, dt = Math.min(48, now - (last || now));
        const v = view.current;
        setView({ ...v, x: v.x + g.vx * dt, y: v.y + g.vy * dt });
        g.vx *= Math.pow(0.9, dt / 16); g.vy *= Math.pow(0.9, dt / 16);
        if (Math.hypot(g.vx, g.vy) < 0.01) glide.current = null;
      }
      last = now;
      const animate = !reduce.current; // pulses and breathing keep drawing
      if (!dirty.current && !animate) return;
      dirty.current = false;
      const dpr = Math.min(fullRef.current ? 2.5 : 2, (window.devicePixelRatio || 1) * (parseFloat(getComputedStyle(document.body).zoom || "1") || 1));
      const W = Math.round(bw * dpr), H = Math.round(bh * dpr);
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#06090d";
      ctx.fillRect(0, 0, bw, bh);
      const v = view.current, s = bb * v.k;
      const sx = (x: number) => v.x + x * s, sy = (y: number) => v.y + y * s;

      // Pictures, coarse to fine; skip the ones a finer, fully drawn picture already hides.
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      const vis: { L: DLayer; a: number; e: Pic; ratio: number }[] = [];
      for (const L of order) {
        const X0 = sx(L.x0), Y0 = sy(L.y0), X1 = sx(L.x1), Y1 = sy(L.y1);
        const pad = Math.max(60, (X1 - X0) * 0.3);
        if (X1 < -pad || Y1 < -pad || X0 > bw + pad || Y0 > bh + pad) continue;
        const ratio = (s * dpr) / (L.px / (L.x1 - L.x0)); // device px per picture px
        if (L.level !== "world" && ratio < 0.05) continue;
        const e = get(L, ratio < 0.3 ? 4 : ratio < 0.6 ? 2 : 1);
        if (!e.ready || L.level !== "world" && ratio < 0.09) continue;
        // fade in once sharp enough, and out again when stretched far past its detail (no blurry blobs)
        const a = (L.level === "world" ? 1 : smooth(0.09, 0.22, ratio)) * (1 - smooth(5, 12, ratio)) * (reduce.current ? 1 : clamp((now - e.ready) / 450, 0, 1));
        if (a <= 0.002) continue;
        vis.push({ L, a, e, ratio });
      }
      let start = 0;
      for (let i = vis.length - 1; i >= 0; i--) {
        const { L, a } = vis[i];
        const mx = (L.x1 - L.x0) * 0.15, my = (L.y1 - L.y0) * 0.15;
        if (a >= 0.999 && sx(L.x0 + mx) <= 0 && sy(L.y0 + my) <= 0 && sx(L.x1 - mx) >= bw && sy(L.y1 - my) >= bh) { start = i; break; }
      }
      for (let i = start; i < vis.length; i++) {
        const { L, a, e, ratio } = vis[i];
        ctx.globalAlpha = a;
        const src = best(e, ratio < 0.3 ? 4 : ratio < 0.6 ? 2 : 1);
        if (!src) continue;
        // draw only the part on screen (big pictures at deep zoom)
        const X0 = sx(L.x0), Y0 = sy(L.y0), pw = (sx(L.x1) - X0), ph = (sy(L.y1) - Y0);
        const cx0 = clamp(-X0 / pw, 0, 1), cy0 = clamp(-Y0 / ph, 0, 1), cx1 = clamp((bw - X0) / pw, 0, 1), cy1 = clamp((bh - Y0) / ph, 0, 1);
        if (cx1 <= cx0 || cy1 <= cy0) continue;
        const iw = src.naturalWidth, ih = src.naturalHeight;
        ctx.drawImage(src, cx0 * iw, cy0 * ih, (cx1 - cx0) * iw, (cy1 - cy0) * ih, X0 + cx0 * pw, Y0 + cy0 * ph, (cx1 - cx0) * pw, (cy1 - cy0) * ph);
      }
      ctx.globalAlpha = 1;
      // where the world picture ends (above and below, on a tall box), let it melt into the night
      for (const [edge, dir] of [[sy(0), 1], [sy(h), -1]] as const) {
        if (edge < -80 || edge > bh + 80) continue;
        const g = ctx.createLinearGradient(0, edge, 0, edge + dir * 70);
        g.addColorStop(0, "rgba(6,9,13,1)"); g.addColorStop(1, "rgba(6,9,13,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, dir > 0 ? edge - 1 : edge - 70, bw, 71);
      }

      // The web: axons between places, fibres to each point, cells that breathe, impulses that travel.
      const time = reduce.current ? 0 : now / 1000;
      const intro = reduce.current ? 1 : clamp((now - t0.current) / 2200, 0, 1);
      const sel = selRef.current;
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      const curve = (x0: number, y0: number, x1: number, y1: number, bend: number) => {
        const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = x1 - x0, dy = y1 - y0;
        return [mx - dy * bend, my + dx * bend];
      };
      const qpt = (x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, t: number) =>
        [(1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1, (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1];
      const pulse = (x: number, y: number, r: number, rgb: string, a: number) => {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `rgba(255,250,235,${a})`); g.addColorStop(0.35, `rgba(${rgb},${a * 0.55})`); g.addColorStop(1, `rgba(${rgb},0)`);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      };
      // axons between places (fade as you dive into one)
      const routeA = (1 - smooth(Math.log(6), Math.log(60), Math.log(v.k))) * intro;
      if (routeA > 0.01) {
        const route = hubs.filter((p) => p.route);
        route.slice(1).forEach((p, i) => {
          const a = route[i];
          const x0 = sx(a.x), y0 = sy(a.y), x1 = sx(p.x), y1 = sy(p.y);
          const [cx, cy] = curve(x0, y0, x1, y1, x1 > x0 ? -0.22 : 0.22);
          const grow = clamp(intro * route.length - i, 0, 1);
          ctx.strokeStyle = `rgba(${GOLD},${0.32 * routeA})`;
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          const N = 40;
          for (let j = 0; j <= N * grow; j++) { const [x, y] = qpt(x0, y0, cx, cy, x1, y1, j / N); j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
          ctx.stroke();
          if (grow >= 1) for (const off of [0, 0.5]) {
            const t = (time * 0.18 + i * 0.37 + off) % 1;
            const [x, y] = qpt(x0, y0, cx, cy, x1, y1, t);
            pulse(x, y, 5, GOLD, 0.8 * routeA * Math.sin(Math.PI * t));
          }
        });
      }
      // each place: fibres to its points, then the cells
      hubs.forEach((hb, hi) => {
        const hx = sx(hb.x), hy = sy(hb.y);
        if (hx < -400 || hy < -400 || hx > bw + 400 || hy > bh + 400) {
          // still draw fibres that cross the screen from an off-screen hub
          if (!hb.nodes.some((n) => { const x = sx(n.x), y = sy(n.y); return x > -40 && y > -40 && x < bw + 40 && y < bh + 40; })) return;
        }
        const born = clamp(intro * hubs.length * 0.9 - hi * 0.6, 0, 1);
        if (born <= 0) return;
        const rgb = hb.heart ? PINK : GOLD;
        const hot = sel?.hub === hi;
        const dim = sel && !hot ? 0.45 : 1;
        hb.nodes.forEach((n, ni) => {
          let nx = sx(n.x), ny = sy(n.y);
          const d = Math.hypot(nx - hx, ny - hy);
          const stub = d < 16;
          if (stub) { // too close to tell apart: a short dendrite pointing the right way
            const ang = d > 0.3 ? Math.atan2(ny - hy, nx - hx) : (ni / hb.nodes.length) * Math.PI * 2 - 1;
            const L = 11 + 2 * Math.sin(time * 1.3 + ni);
            nx = hx + Math.cos(ang) * L; ny = hy + Math.sin(ang) * L;
          }
          const [cx, cy] = curve(hx, hy, nx, ny, 0.14 * (ni % 2 ? 1 : -1));
          ctx.strokeStyle = `rgba(${rgb},${(stub ? 0.5 : 0.42) * born * dim})`;
          ctx.lineWidth = stub ? 1.1 : 1.2;
          ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo(cx, cy, nx, ny); ctx.stroke();
          if (!stub) {
            if (!reduce.current) {
              const t = (time * 0.45 + ni * 0.29 + hi * 0.13) % 1;
              const [px, py] = qpt(hx, hy, cx, cy, nx, ny, t);
              pulse(px, py, 4.5, rgb, 0.9 * Math.sin(Math.PI * t) * dim);
            }
            const on = sel?.hub === hi && sel.node === ni;
            const br = 1 + 0.12 * Math.sin(time * 2 + ni * 1.7);
            pulse(nx, ny, 11 * br * (on ? 1.5 : 1), rgb, 0.55 * born * dim);
            ctx.strokeStyle = `rgba(${rgb},${0.9 * born * dim})`;
            ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.arc(nx, ny, on ? 6.5 : 4.5, 0, 7); ctx.stroke();
            if (on && !reduce.current) {
              const ring = (time * 0.8) % 1;
              ctx.strokeStyle = `rgba(${rgb},${0.6 * (1 - ring)})`;
              ctx.beginPath(); ctx.arc(nx, ny, 7 + ring * 18, 0, 7); ctx.stroke();
            }
          } else {
            ctx.fillStyle = `rgba(${rgb},${0.8 * born * dim})`;
            ctx.beginPath(); ctx.arc(nx, ny, 1.6, 0, 7); ctx.fill();
          }
        });
        const br = 1 + 0.14 * Math.sin(time * 1.6 + hi);
        pulse(hx, hy, 20 * br * born * (hot ? 1.25 : 1), rgb, 0.6 * dim);
        ctx.fillStyle = `rgba(255,248,230,${0.95 * born})`;
        ctx.beginPath(); ctx.arc(hx, hy, 3.6 * born, 0, 7); ctx.fill();
        ctx.strokeStyle = `rgba(${rgb},${0.95 * born * dim})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(hx, hy, 7.5 * born, 0, 7); ctx.stroke();
        if (hot && sel?.node == null && !reduce.current) {
          const ring = (time * 0.7) % 1;
          ctx.strokeStyle = `rgba(${rgb},${0.6 * (1 - ring)})`;
          ctx.beginPath(); ctx.arc(hx, hy, 9 + ring * 26, 0, 7); ctx.stroke();
        }
      });
      ctx.globalCompositeOperation = "source-over";

      // Labels (HTML, crisp and clickable): placed, then hidden where they would overlap.
      const taken: number[][] = [];
      const hit = (x0: number, y0: number, x1: number, y1: number) => taken.some((r) => x0 < r[2] && x1 > r[0] && y0 < r[3] && y1 > r[1]);
      const small = bw < 520;
      const fs = small ? 6.6 : 7.4; // px per letter, roughly
      const ordered = pins.map((p, i) => ({ ...p, i })).sort((a, c) => {
        const pa = (sel && a.hub === sel.hub ? 0 : 2) + (a.node == null ? 0 : 1), pc = (sel && c.hub === sel.hub ? 0 : 2) + (c.node == null ? 0 : 1);
        return pa - pc;
      });
      for (const p of ordered) {
        const el = pinEls.current[p.i];
        if (!el) continue;
        const hb = hubs[p.hub];
        const x = sx(p.p.x), y = sy(p.p.y);
        let show = x > -20 && y > -20 && x < bw + 20 && y < bh + 20;
        let left = false;
        if (p.node != null) {
          const d = Math.hypot(x - sx(hb.x), y - sy(hb.y));
          show = show && d >= 34;
          left = x > bw * 0.7;
        } else {
          left = v.k < 6 && hb.side ? hb.side === "left" : x > bw * 0.72;
          show = show && intro > 0.4;
        }
        const tw = p.p.name.length * fs + 18, th = 18;
        if (!left && x + tw > bw - 6) left = true; // never run off the right edge
        if (left && x - tw < 6) left = false;
        const r = left ? [x - tw - 4, y - th / 2, x - 8, y + th / 2] : [x + 8, y - th / 2, x + tw + 4, y + th / 2];
        if (show && hit(r[0], r[1], r[2], r[3])) show = false;
        if (show) taken.push(r);
        el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
        el.classList.toggle("show", show);
        el.classList.toggle("left", left);
      }

      // The readout, top left: scale, where you are, local time there.
      const H0 = hud.current;
      const cyF = (bh / 2 - v.y) / s, cxF = (bw / 2 - v.x) / s;
      const lat = latOf(cyF), lon = lonOf(cxF);
      const metresPerPx = 1000 / (s * perKm(lat));
      const span = metresPerPx * bw;
      const e = Math.floor(Math.log10(span));
      if (H0.exp) H0.exp.innerHTML = `10<sup>${e}</sup> m`;
      const target = metresPerPx * (small ? 60 : 80);
      const p10 = Math.pow(10, Math.floor(Math.log10(target)));
      const nice = [1, 2, 5, 10].map((m) => m * p10).filter((m) => m <= target).pop() || p10;
      if (H0.bar) H0.bar.style.width = `${(nice / metresPerPx).toFixed(1)}px`;
      if (H0.dist) H0.dist.textContent = nice >= 1000 ? `${(nice / 1000).toLocaleString("en")} km` : `${nice} m`;
      let near = -1, nd = Infinity;
      hubs.forEach((hb, i) => [hb, ...hb.nodes].forEach((q) => { const d = Math.hypot(sx(q.x) - bw / 2, sy(q.y) - bh / 2); if (d < nd) { nd = d; near = i; } }));
      const close = near >= 0 && nd < Math.max(bw, bh) * 0.9 && v.k > 4;
      if (H0.place) H0.place.textContent = close ? hubs[near].name : lon < -30 ? "North America" : "Europe";
      if (H0.where && (now - lastHud > 250 || dirty.current)) {
        lastHud = now;
        let t = "";
        if (close) t = " · " + localTime(hubs[near].tz);
        H0.where.textContent = `${fmtLat(lat)} · ${fmtLon(lon)}${t}`;
      }
    };
    let lastHud = 0;
    raf = requestAnimationFrame(frame);
    const io = new IntersectionObserver(([en]) => {
      visible.current = en.isIntersecting;
      if (en.isIntersecting && !t0.current) t0.current = performance.now();
      dirty.current = true;
    }, { threshold: 0.01 });
    io.observe(canvas);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layers, hubs, w, h, fix, setView]);

  // Pointer: drag (with a glide when let go), pinch, double tap.
  const pts = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ d: number } | null>(null);
  const trail = useRef<{ x: number; y: number; t: number }[]>([]);
  const lastTap = useRef(0);
  const local = (e: { clientX: number; clientY: number }) => {
    const r = box.current!.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (sizeRef.current.bw / r.width), y: (e.clientY - r.top) * (sizeRef.current.bh / r.height) };
  };
  const tap = useRef<{ x: number; y: number; t: number } | null>(null);
  const down = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("button, a, .dm-card")) return;
    // On a phone the map on the page is a preview, so the page keeps scrolling: a tap opens it full screen.
    if (e.pointerType !== "mouse" && coarse && !fullRef.current) { tap.current = { x: e.clientX, y: e.clientY, t: performance.now() }; return; }
    ease0.current = null;
    box.current!.setPointerCapture(e.pointerId);
    fly.current = null; glide.current = null;
    const p = local(e);
    pts.current.set(e.pointerId, p);
    trail.current = [{ ...p, t: performance.now() }];
    if (pts.current.size === 2) { const [a, c] = [...pts.current.values()]; pinch.current = { d: Math.hypot(a.x - c.x, a.y - c.y) }; }
    const now = performance.now();
    if (e.pointerType !== "mouse" && now - lastTap.current < 300) zoomBy(2.2, p.x, p.y);
    lastTap.current = now;
  };
  const move = (e: React.PointerEvent) => {
    const prev = pts.current.get(e.pointerId);
    if (!prev) return;
    const p = local(e);
    pts.current.set(e.pointerId, p);
    const v = view.current;
    if (pts.current.size >= 2 && pinch.current) {
      const [a, c] = [...pts.current.values()];
      const d = Math.hypot(a.x - c.x, a.y - c.y);
      const f = d / pinch.current.d;
      pinch.current.d = d;
      const mx = (a.x + c.x) / 2, my = (a.y + c.y) / 2;
      const k = clamp(v.k * f, kMin, MAX_K), s = k / v.k;
      setView({ k, x: mx - (mx - v.x) * s + (p.x - prev.x) / 2, y: my - (my - v.y) * s + (p.y - prev.y) / 2 });
    } else {
      setView({ ...v, x: v.x + p.x - prev.x, y: v.y + p.y - prev.y });
      const now = performance.now();
      trail.current.push({ ...p, t: now });
      while (trail.current.length > 2 && now - trail.current[0].t > 90) trail.current.shift();
    }
  };
  const up = (e: React.PointerEvent) => {
    const tp = tap.current;
    tap.current = null;
    if (tp && e.type === "pointerup" && Math.hypot(e.clientX - tp.x, e.clientY - tp.y) < 10 && performance.now() - tp.t < 500) { setFull(true); return; }
    pts.current.delete(e.pointerId);
    if (pts.current.size < 2) pinch.current = null;
    if (pts.current.size === 0 && !reduce.current) {
      const tr = trail.current, a = tr[0], c = tr[tr.length - 1];
      if (a && c && c.t - a.t > 10 && performance.now() - c.t < 60) {
        const vx = (c.x - a.x) / (c.t - a.t), vy = (c.y - a.y) / (c.t - a.t);
        if (Math.hypot(vx, vy) > 0.15) glide.current = { vx, vy };
      }
    }
  };
  // Ctrl/⌘ + wheel (and trackpad pinch) zooms; a plain wheel scrolls the page and shows a hint.
  useEffect(() => {
    const el = box.current!;
    let t: ReturnType<typeof setTimeout>;
    // In full screen a plain wheel zooms too. A mouse wheel notch eases in; a trackpad pinch follows the fingers.
    const wheel = (e: WheelEvent) => {
      if (!(e.ctrlKey || e.metaKey || fullRef.current)) { setHint(true); clearTimeout(t); t = setTimeout(() => setHint(false), 1600); return; }
      e.preventDefault();
      fly.current = null; glide.current = null;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) * (sizeRef.current.bw / r.width), py = (e.clientY - r.top) * (sizeRef.current.bh / r.height);
      const notch = e.deltaMode !== 0 || (Math.abs(e.deltaY) >= 50 && Number.isInteger(e.deltaY) && !e.ctrlKey);
      const f = Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : notch ? 0.0035 : 0.0028));
      if (notch && !reduce.current) { ease0.current = { k: clamp((ease0.current?.k ?? view.current.k) * f, 1, MAX_K), px, py }; dirty.current = true; return; }
      ease0.current = null;
      const v = view.current;
      const k = clamp(v.k * f, 1, MAX_K), s = k / v.k;
      setView({ k, x: px - (px - v.x) * s, y: py - (py - v.y) * s });
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => { el.removeEventListener("wheel", wheel); clearTimeout(t); };
  }, [setView]);
  // Full screen (a fixed layer, which also works on phones), Esc to leave.
  useEffect(() => {
    if (!full) return;
    const key = (e: KeyboardEvent) => {
      const { bw, bh } = sizeRef.current, v = view.current, n = 120;
      if (e.key === "Escape") setFull(false);
      else if (e.key === "+" || e.key === "=") zoomBy(1.6, bw / 2, bh / 2);
      else if (e.key === "-") zoomBy(1 / 1.6, bw / 2, bh / 2);
      else if (e.key === "0") whole();
      else if (e.key.startsWith("Arrow")) {
        e.preventDefault(); glide.current = null; ease0.current = null;
        setView({ ...v, x: v.x + (e.key === "ArrowLeft" ? n : e.key === "ArrowRight" ? -n : 0), y: v.y + (e.key === "ArrowUp" ? n : e.key === "ArrowDown" ? -n : 0) });
      }
    };
    window.addEventListener("keydown", key);
    document.documentElement.classList.add("dm-locked");
    return () => { window.removeEventListener("keydown", key); document.documentElement.classList.remove("dm-locked"); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [full]);
  useEffect(() => { setCoarse(window.matchMedia("(pointer: coarse)").matches); }, []);

  const card = sel ? (sel.node != null ? { kicker: hubs[sel.hub].name, ...hubs[sel.hub].nodes[sel.node] } : { kicker: hubs[sel.hub].country, ...hubs[sel.hub] }) : null;
  const countries = new Set(hubs.map((p) => p.country)).size;
  const points = hubs.reduce((n, p) => n + p.nodes.length, 0);

  return (
    <div className={`dm${full ? " full" : ""}${coarse ? " touch" : ""}`}>
      <div className="dm-head">
        <h2 className="title">{title}</h2>
        <span className="label">{hubs.length} places · {points} points · {countries} countries</span>
      </div>
      <div
        className="dm-stage"
        ref={box}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onDoubleClick={(e) => { const p = local(e); zoomBy(2.2, p.x, p.y); }}
      >
        <canvas ref={cv} className="dm-canvas" aria-label="Map of the places I have lived and worked" role="img" />
        <div className="dm-pins">
          {pins.map((p, i) => {
            const hb = hubs[p.hub];
            const on = sel && sel.hub === p.hub && sel.node === p.node;
            return (
              <button
                key={i}
                ref={(el) => { pinEls.current[i] = el; }}
                type="button"
                className={`dm-pin${p.node == null ? " hub" : ""}${hb.heart ? " heart" : ""}${on ? " on" : ""}`}
                onClick={() => go({ hub: p.hub, node: p.node })}
                aria-label={`${p.p.name}: fly there`}
              >
                <span>{p.p.name}{p.node == null && hb.heart ? <i className="dm-heart" aria-hidden="true"> ♥</i> : null}</span>
              </button>
            );
          })}
        </div>

        <div className="dm-hud" aria-hidden="true">
          <b ref={(el) => { hud.current.exp = el; }}>10<sup>7</sup> m</b>
          <span className="dm-place" ref={(el) => { hud.current.place = el; }} />
          <span className="dm-where" ref={(el) => { hud.current.where = el; }} />
          <span className="dm-scale"><i ref={(el) => { hud.current.bar = el; }} /><em ref={(el) => { hud.current.dist = el; }} /></span>
        </div>
        <div className="dm-top">
          {away && <button type="button" className="dm-btn" onClick={whole} aria-label="Back to the whole map" title="Whole map">↺</button>}
          <button type="button" className="dm-full" onClick={() => setFull((f) => !f)} aria-label={full ? "Leave full screen" : "Open the map in full screen"}>
            {full ? <>✕<span> Close</span></> : <>⤢<span> Full screen</span></>}
          </button>
        </div>

        <div className={`dm-card${card ? " show" : ""}`} key={sel ? `${sel.hub}-${sel.node}` : "none"}>
          {card && (
            <>
              {card.photo && <img src={card.photo} alt="" />}
              <div>
                <span className="dm-kicker"><i style={{ background: hubs[sel!.hub].heart ? `rgb(${PINK})` : `rgb(${GOLD})` }} />{card.kicker}</span>
                <b>{card.name}</b>
                <span className="dm-line">{card.line}</span>
                <span className="dm-ll">{fmtLat(card.lat)} · {fmtLon(card.lon)}</span>
              </div>
              <button type="button" className="dm-x" onClick={() => setSel(null)} aria-label="Close">×</button>
            </>
          )}
        </div>

        <div className="dm-bottom">
          <div className="dm-chips" ref={chipRow}>
            {pins.map((p, i) => {
              const on = sel && sel.hub === p.hub && sel.node === p.node;
              return (
                <button key={i} type="button" className={`dm-chip${on ? " on" : ""}${p.node == null ? " hub" : ""}`} onClick={() => go({ hub: p.hub, node: p.node })}>
                  <i style={{ background: hubs[p.hub].heart ? `rgb(${PINK})` : `rgb(${GOLD})` }} />{p.p.name}
                </button>
              );
            })}
          </div>
          <div className="dm-zoom">
            <button type="button" className="dm-btn" onClick={() => zoomBy(2.4)} aria-label="Zoom in">+</button>
            <button type="button" className="dm-btn" onClick={() => zoomBy(1 / 2.4)} aria-label="Zoom out">−</button>
          </div>
        </div>
        <div className={`dm-hint${hint ? " show" : ""}`} aria-hidden="true">Ctrl or ⌘ + scroll to zoom · or open full screen</div>
        {coarse && !full && <span className="dm-tap" aria-hidden="true">Tap to explore</span>}
      </div>
      <div className="dm-foot">
        <span>Streets © OpenStreetMap contributors via Overture Maps · coasts and city lights Natural Earth</span>
        <button type="button" className={`dm-how${how ? " open" : ""}`} onClick={() => setHow((o) => !o)} aria-expanded={how}>How this is made <i>+</i></button>
      </div>
      {how && (
        <p className="dm-how-text">
          Every street of every place here was drawn once, when the site was built, into still pictures: about 30 of them, from the whole
          world down to a few streets. The map only loads the ones you zoom into and blends them as you go, so it stays smooth on a phone.
          Each place is a cell, its points hang off it on fibres, and the line between places is the axon that joins them.
        </p>
      )}
    </div>
  );
}


// Local time at a place, with the zone the way people there write it (CST, PST, CET).
function localTime(tz: string) {
  try {
    const opt = { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: tz, timeZoneName: "short" } as const;
    const us = new Intl.DateTimeFormat("en-US", opt).format(new Date());
    return us.includes("GMT") ? new Intl.DateTimeFormat("en-GB", opt).format(new Date()) : us;
  } catch { return ""; }
}
