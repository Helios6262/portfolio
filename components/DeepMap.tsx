"use client";
// The places map, like a nervous system: each place is a cell, its own points hang off it on glowing fibres,
// and the route between places is the axon that joins them. You can fly from the world at night all the way
// down to the street web around each point. Pictures come from public/map/deep (scripts/map/render.mjs) and are
// drawn on one canvas, loaded only when you zoom near them. Drag to move; pinch, Ctrl + scroll, double click
// or + / − to zoom; tap a place or a chip to fly there.
import { isScrolling } from "@/lib/scrolling";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import { perKm, latOf, lonOf } from "@/lib/merc";
import { GlobeGL, onGlobe, greatCircle } from "./globe-gl";

export type DNode = { name: string; line: string; photo?: string; x: number; y: number; lat: number; lon: number };
export type DHub = DNode & { id: string; country: string; tz: string; route: boolean; heart: boolean; side: "" | "left" | "right"; nodes: DNode[] };
export type DLayer = { id: string; level: string; z: number; x0: number; y0: number; x1: number; y1: number; px: number; h: number };
type View = { x: number; y: number; k: number };
type Sel = { hub: number; node: number | null } | null;
// A sponsor: shown only while the "Sponsors" layer is on.
export type DSponsor = { name: string; line: string; where: string; x: number; y: number; lat: number; lon: number };
export type DSponsors = { title: string; kicker: string; total?: string; items: DSponsor[] };
// A picture and its smaller copies (@2 half, @4 quarter, @16 tiny preview, from scripts/map/mips.py).
// Every tiny preview loads at once, so a place always shows something; sharper copies blend in over it as they arrive.
type Slot = { img: HTMLImageElement; ok: boolean; t: number };
type Pic = { ready: number; lv: Record<number, Slot> };
// The 3D globe: t eases 0 (flat map) to 1 (globe); it faces lat0/lon0 and is zoomed by g. aim turns it to face a place.
type Globe = { on: boolean; t: number; lat0: number; lon0: number; g: number; idle: number; drawn: boolean; skin: boolean;
  aim: null | { lat: number; lon: number; t0: number; ms: number; from: [number, number]; then: () => void } };
type Soma = { x: number; y: number; hub: number; node: number | null };

const MAX_K = 14000;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const GOLD = "255,196,110", PINK = "255,143,163", TEAL = "118,228,214";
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

// w: the width (frame units) of the first view, Americas to Europe, which fits the box at zoom 1. wAll: the whole picture,
// which reaches on to East Asia; zooming out below 1 shows it.
export function DeepMap({ title, w, wAll = w, h, layers, hubs, sponsors }: { title: string; w: number; wAll?: number; h: number; layers: DLayer[]; hubs: DHub[]; sponsors?: DSponsors }) {
  const box = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const hud = useRef<{ exp: HTMLElement | null; bar: HTMLElement | null; dist: HTMLElement | null; place: HTMLElement | null; where: HTMLElement | null }>({ exp: null, bar: null, dist: null, place: null, where: null });
  const pinEls = useRef<(HTMLButtonElement | null)[]>([]);
  const spEls = useRef<(HTMLButtonElement | null)[]>([]);
  const spList = sponsors?.items ?? [];
  const [spOn, setSpOn] = useState(false); // the sponsors layer
  const spOnRef = useRef(false);
  spOnRef.current = spOn;
  const [spSel, setSpSel] = useState<number | null>(null);
  const spSelRef = useRef<number | null>(null);
  spSelRef.current = spSel;
  const chipRow = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ bw: 864, bh: 500 });
  const sizeRef = useRef(size);
  sizeRef.current = size;
  const view = useRef<View>({ x: 0, y: 0, k: 1 });
  const [sel, setSel] = useState<Sel>(null);
  const selRef = useRef<Sel>(null);
  selRef.current = sel;
  const [away, setAway] = useState(false); // not at the whole-world view
  const awayRef = useRef(false);
  awayRef.current = away;
  const [zone, setZone] = useState(-1); // the place you are looking at when you got there by dragging and zooming
  const zoneRef = useRef(-1);
  const [full, setFull] = useState(false);
  const [hint, setHint] = useState(false);
  const [how, setHow] = useState(false);
  // The quiet guide: one line on how to move the map, shown once when it first comes into view, gone at the first touch.
  const [guide, setGuide] = useState(false);
  const guided = useRef(false);
  const [mac, setMac] = useState(false);
  const act = useRef(0); // the last time the visitor touched the map; after a while of rest, a soft ring visits each place
  const lastTouch = useRef(0);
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
  const gcv = useRef<HTMLCanvasElement>(null); // the globe (WebGL), under the flat map
  const ocv = useRef<HTMLCanvasElement>(null); // the places on the globe, over it
  const glob = useRef<GlobeGL | null>(null);
  const [globe, setGlobe] = useState(false);
  const [glOk, setGlOk] = useState(false);
  const globeRef = useRef<Globe>({
    on: false, t: 0, g: 1, idle: 0, drawn: false, skin: false, aim: null,
    lat0: 28, lon0: hubs.filter((p) => p.route).reduce((a, p, _, all) => a + p.lon / all.length, 0) || -60,
  });
  // The cursor (computer only) and the place nearest to it, joined by a fine line.
  const hover = useRef<{ x: number; y: number } | null>(null);
  const somas = useRef<Soma[]>([]);
  const nearT = useRef<Soma | null>(null);
  const nearPin = useRef(-1);

  // Flat list of every point, for pins and chips: hubs first, each followed by its nodes.
  const pinStart = hubs.map((_, hi) => hubs.slice(0, hi).reduce((n, p) => n + 1 + p.nodes.length, 0));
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
  const kMin = w / wAll; // zoomed all the way out, the whole picture fits the width; on a phone it sits in its tall box with night above and below
  const fix = useCallback((v: View): View => {
    const { bw, bh } = sizeRef.current, bb = bw / w;
    const k = clamp(v.k, w / wAll, MAX_K), s = bb * k;
    const x = wAll * s >= bw ? clamp(v.x, bw - wAll * s, 0) : (bw - wAll * s) / 2;
    const y = h * s >= bh ? clamp(v.y, bh - h * s, 0) : (bh - h * s) / 2;
    return { x, y, k };
  }, [w, wAll, h]);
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
  const flyTo = useCallback((cx: number, cy: number, k: number, ms?: number) => {
    const { bw, bh } = sizeRef.current, bb = bw / w;
    glide.current = null;
    const v = view.current;
    const target = fix({ k, x: bw / 2 - cx * bb * k, y: bh / 2 - cy * bb * k });
    const tcx = (bw / 2 - target.x) / (bb * target.k), tcy = (bh / 2 - target.y) / (bb * target.k);
    if (reduce.current) { setView(target); return; }
    const p = zoomPath([(bw / 2 - v.x) / (bb * v.k), (bh / 2 - v.y) / (bb * v.k), bw / (bb * v.k)], [tcx, tcy, bw / (bb * target.k)]);
    fly.current = { t0: performance.now(), ms: ms ?? clamp(p.S * 520, 700, 3400), at: p.at };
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
  const setGlobeOn = useCallback((on: boolean) => {
    const G = globeRef.current;
    if (G.on === on) return;
    G.on = on; G.idle = performance.now(); G.aim = null;
    if (on && !G.skin && glob.current) { G.skin = true; glob.current.load("/map/deep/globe", [16, 4, 1]); }
    setGlobe(on);
    dirty.current = true;
  }, []);
  const go = useCallback((s: NonNullable<Sel>) => {
    const G = globeRef.current;
    if (G.on) {
      // On the globe: turn to face the place, then land on the flat map and fly in.
      const hb = hubs[s.hub], q = s.node != null ? hb.nodes[s.node] : hb;
      setSel(s);
      G.aim = { lat: clamp(q.lat, -60, 60), lon: q.lon, t0: performance.now(), ms: reduce.current ? 0 : 800, from: [G.lat0, G.lon0], then: () => {
        setGlobeOn(false);
        const [cx, cy] = centreOf(s);
        flyTo(cx, cy, kFor(s));
      } };
      return;
    }
    setSpSel(null);
    setSel(s);
    const [cx, cy] = centreOf(s);
    flyTo(cx, cy, kFor(s));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flyTo, kFor, setGlobeOn]);
  // A sponsor: land on the flat map and frame about 2,500 km around it (the night-lights pictures reach that far everywhere).
  const goSponsor = (i: number) => {
    const q = spList[i];
    if (!q) return;
    setGlobeOn(false); setSel(null); setSpSel(i);
    const { bw, bh } = sizeRef.current, bb = bw / w;
    const k = clamp(Math.min(bw, bh) / (2500 * perKm(q.lat) * bb), kMin, MAX_K);
    // on a narrow box the card covers the lower half: keep the pin in the upper part
    flyTo(q.x, q.y + (bw < 520 ? (bh * 0.2) / (bb * k) : 0), k);
  };
  const toggleSponsors = () => {
    const on = !spOnRef.current;
    setSpOn(on); setSpSel(null); setSel(null);
    if (on) {
      // zoom out far enough to show every sponsor (Melasta is in Shenzhen) with the places
      setGlobeOn(false);
      const { bw, bh } = sizeRef.current, bb = bw / w;
      const xs = [...spList.map((q) => q.x), ...hubs.map((p) => p.x)], ys = [...spList.map((q) => q.y), ...hubs.map((p) => p.y)];
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      const k = clamp(Math.min((bw * 0.86) / ((x1 - x0) * bb), (bh * 0.6) / ((y1 - y0) * bb)), kMin, 1);
      flyTo((x0 + x1) / 2, (y0 + y1) / 2, k);
    } else if (awayRef.current || globeRef.current.on) whole();
    dirty.current = true;
  };
  const whole = () => { setGlobeOn(false); setSel(null); setSpSel(null); const v = home(); const { bw, bh } = sizeRef.current, bb = bw / w; flyTo((bw / 2 - v.x) / (bb * v.k), (bh / 2 - v.y) / (bb * v.k), v.k); };
  const backHome = useRef<(() => void) | null>(null);
  backHome.current = () => { if (globeRef.current.on) setGlobeOn(false); if (awayRef.current) whole(); };
  const enterGlobe = () => { setSel(null); if (awayRef.current) whole(); setGlobeOn(true); };
  const guideT = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const seen = (byHand = true) => {
    if (byHand) act.current = performance.now();
    if (guided.current) return;
    guided.current = true;
    clearTimeout(guideT.current);
    setGuide(false);
    try { sessionStorage.setItem("dm-guided", "1"); } catch {}
  };
  // When the map comes into view: it settles gently from a little closer, then the guide line fades in.
  const arrive = (first: boolean) => {
    if (first && !reduce.current && !awayRef.current && !selRef.current) {
      const { bw, bh } = sizeRef.current, bb = bw / w, v = home();
      const cx = (bw / 2 - v.x) / (bb * v.k), cy = (bh / 2 - v.y) / (bb * v.k);
      view.current = fix({ k: v.k * 1.14, x: bw / 2 - cx * bb * v.k * 1.14, y: bh / 2 - cy * bb * v.k * 1.14 });
      flyTo(cx, cy, v.k, 2600);
    }
    if (guided.current || guideT.current) return;
    guideT.current = setTimeout(() => {
      guideT.current = undefined;
      if (guided.current || !visible.current || fullRef.current) return;
      setGuide(true);
      guideT.current = setTimeout(() => seen(false), 7000);
    }, first ? 2400 : 900);
  };
  useEffect(() => {
    try { if (sessionStorage.getItem("dm-guided")) guided.current = true; } catch {}
    setMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));
    return () => clearTimeout(guideT.current);
  }, []);
  const zoomBy = (f: number, px?: number, py?: number) => {
    const G = globeRef.current;
    if (G.on) { G.g = clamp(G.g * Math.pow(f, 0.5), 0.7, 2.6); G.idle = performance.now(); dirty.current = true; return; }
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

  // The trail keeps its last crumb in view (phones).
  const trailEl = useRef<HTMLElement>(null);
  useEffect(() => { const t = trailEl.current; if (t) t.scrollTo({ left: t.scrollWidth, behavior: "smooth" }); }, [sel, zone, away, globe]);
  // The active chip scrolls into view.
  useEffect(() => {
    const row = chipRow.current;
    if (!row || !sel) return;
    const el = row.children[sel.hub] as HTMLElement | undefined;
    if (el) row.scrollTo({ left: el.offsetLeft - row.clientWidth / 2 + el.clientWidth / 2, behavior: reduce.current ? "auto" : "smooth" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel]);

  // The drawing loop: runs only while the map is on screen.
  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canvas = cv.current!, ctx = canvas.getContext("2d")!;
    const over = ocv.current!, octx = over.getContext("2d")!;
    if (!glob.current && gcv.current) {
      glob.current = new GlobeGL(gcv.current, () => { dirty.current = true; });
      setGlOk(!!glob.current.gl);
    }
    let raf = 0, last = 0, lastPaint = 0, lastG = 0;
    const order = layers.slice().sort((a, c) => a.z - c.z);
    // Load the copy a picture needs at this zoom (1 = full, 2 = half, 4 = quarter); draw the best one ready.
    const get = (L: DLayer, f: number, low = false) => {
      let e = imgs.current.get(L.id);
      if (!e) { e = { ready: 0, lv: {} }; imgs.current.set(L.id, e); }
      if (!e.lv[f]) {
        const img = new Image();
        img.decoding = "async";
        if (low) img.setAttribute("fetchpriority", "low");
        const slot: Slot = { img, ok: false, t: 0 };
        e.lv[f] = slot;
        const entry = e;
        img.onload = () => { (img.decode ? img.decode() : Promise.resolve()).catch(() => {}).then(() => {
          slot.ok = true; slot.t = performance.now(); if (!entry.ready) entry.ready = slot.t; dirty.current = true;
        }); };
        img.src = `/map/deep/${L.id}${f > 1 ? `@${f}` : ""}.webp`;
      }
      return e;
    };
    // Straight away: the world (tiny, then quarter). Once the map is near the screen: every tiny preview,
    // then the quarter copy of every place in the background, a couple at a time, coarse to fine.
    const world = order.find((L) => L.level === "world");
    if (world) { get(world, 16); get(world, 4); }
    let queueStarted = false;
    const warm = () => {
      if (queueStarted) return;
      queueStarted = true;
      for (const L of order) get(L, 16);
      // the globe's skin, small copies, so the globe shows at once when asked for
      const G = globeRef.current;
      if (!G.skin && glob.current?.gl) { G.skin = true; glob.current.load("/map/deep/globe", [16, 4]); }
      const rest = order.filter((L) => L.level !== "world");
      let i = 0;
      const next = () => {
        while (i < rest.length && rest[i] && imgs.current.get(rest[i].id)?.lv[4]) i++;
        if (i >= rest.length) return;
        const e = get(rest[i++], 4, true), slot = e.lv[4];
        const done = () => setTimeout(next, 60);
        if (slot.ok) done(); else { slot.img.addEventListener("load", done, { once: true }); slot.img.addEventListener("error", done, { once: true }); }
      };
      const idle = (window as unknown as { requestIdleCallback?: (f: () => void) => void }).requestIdleCallback ?? ((f: () => void) => setTimeout(f, 200));
      idle(() => { next(); next(); });
    };
    const near = new IntersectionObserver(([en]) => { if (en.isIntersecting) { warm(); near.disconnect(); } }, { rootMargin: "800px 0px" });
    near.observe(canvas);
    // At the start of a flight, ask for the pictures of where it lands, so they are there on arrival.
    prefetch.current = (cx, cy, k) => {
      const { bw } = sizeRef.current, dpr = Math.min(2.5, window.devicePixelRatio || 1), s = (bw / w) * k;
      for (const L of order) {
        if (cx < L.x0 || cx > L.x1 || cy < L.y0 || cy > L.y1) continue;
        const ratio = (s * dpr) / (L.px / (L.x1 - L.x0));
        if (ratio >= 0.09 && ratio < 12) get(L, ratio < 0.3 ? 4 : ratio < 0.6 ? 2 : 1);
      }
    };
    // The copy to draw: the one wanted, else the sharpest one ready; plus the next coarser one ready, to blend from.
    const best = (e: Pic, f: number): [Slot | null, Slot | null] => {
      const ladder = [1, 2, 4, 16];
      const want = ladder.indexOf(f);
      let pick: Slot | null = null;
      for (const g of [f, ...ladder.slice(0, want).reverse(), ...ladder.slice(want + 1)]) if (e.lv[g]?.ok) { pick = e.lv[g]; break; }
      if (!pick) return [null, null];
      const pf = Number(Object.keys(e.lv).find((k) => e.lv[+k] === pick));
      const under = ladder.filter((g) => g > pf).map((g) => e.lv[g]).find((x) => x?.ok) ?? null;
      return [pick, under];
    };
    // The fine line from the cursor to the nearest place (computer): it glows, a spark runs along it, the place rings.
    const link = (c: CanvasRenderingContext2D, list: Soma[], time: number, alpha: number) => {
      const hv = hover.current;
      let best: Soma | null = null, bd = 150;
      if (hv && !gdrag.current && !pts.current.size) for (const q of list) { const d = Math.hypot(q.x - hv.x, q.y - hv.y); if (d < bd) { bd = d; best = q; } }
      const pin = best ? pinStart[best.hub] + (best.node == null ? 0 : 1 + best.node) : -1;
      if (pin !== nearPin.current) {
        pinEls.current[nearPin.current]?.classList.remove("near");
        pinEls.current[pin]?.classList.add("near");
        nearPin.current = pin;
      }
      nearT.current = best && bd < 80 ? best : null;
      if (box.current) box.current.style.cursor = nearT.current ? "pointer" : "";
      if (!best || !hv) return;
      const a = (1 - smooth(70, 150, bd)) * alpha;
      const rgb = hubs[best.hub].heart ? PINK : GOLD;
      c.save();
      c.globalCompositeOperation = "lighter";
      const g = c.createLinearGradient(hv.x, hv.y, best.x, best.y);
      g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(0.2, `rgba(${rgb},${0.5 * a})`); g.addColorStop(1, `rgba(${rgb},${a})`);
      c.strokeStyle = g; c.lineWidth = 1.5; c.lineCap = "round";
      c.beginPath(); c.moveTo(hv.x, hv.y); c.lineTo(best.x, best.y); c.stroke();
      const t = (time * 1.3) % 1, sx0 = hv.x + (best.x - hv.x) * t, sy0 = hv.y + (best.y - hv.y) * t;
      const sp = c.createRadialGradient(sx0, sy0, 0, sx0, sy0, 5);
      sp.addColorStop(0, `rgba(255,250,235,${0.9 * a * Math.sin(Math.PI * t)})`); sp.addColorStop(1, `rgba(${rgb},0)`);
      c.fillStyle = sp; c.beginPath(); c.arc(sx0, sy0, 5, 0, 7); c.fill();
      c.strokeStyle = `rgba(${rgb},${0.85 * a})`; c.lineWidth = 1.3;
      c.beginPath(); c.arc(best.x, best.y, 11 + 1.5 * Math.sin(time * 4), 0, 7); c.stroke();
      c.fillStyle = `rgba(${rgb},${0.8 * a})`;
      c.beginPath(); c.arc(hv.x, hv.y, 2, 0, 7); c.fill();
      c.restore();
    };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible.current) return;
      // On the page (not full screen): no drawing while the page scrolls, and a phone breathes at 30 frames a second.
      const G = globeRef.current;
      if (!fullRef.current && !fly.current && !glide.current && !ease0.current && !G.aim && !(G.t > 0 && G.t < 1)) {
        if (isScrolling() && !pts.current.size) return; // a finger on the map is not a page scroll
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
      const time = reduce.current ? 0 : now / 1000;

      // The globe: eases in over the flat map (which fades out under it), turns slowly by itself.
      const gdt = Math.min(48, now - (lastG || now));
      lastG = now;
      const goal = G.on ? 1 : 0;
      if (G.t !== goal) G.t = reduce.current ? goal : clamp(G.t + (goal ? 1 : -1) * gdt / 900, 0, 1);
      const gt = ease(G.t);
      canvas.style.opacity = gt > 0 ? String(1 - gt) : "";
      if (G.aim) {
        const a = G.aim, k = a.ms ? clamp((now - a.t0) / a.ms, 0, 1) : 1, e = ease(k);
        const dl = ((a.lon - a.from[1] + 540) % 360) - 180;
        G.lat0 = a.from[0] + (a.lat - a.from[0]) * e;
        G.lon0 = a.from[1] + dl * e;
        if (k >= 1) { G.aim = null; a.then(); }
      } else if (G.on && !reduce.current && now - G.idle > 1800 && !gdrag.current) G.lon0 -= gdt * 0.004;
      if (gt > 0 || G.drawn) {
        const gl = glob.current;
        const R = Math.min(bw, bh) * 0.42 * G.g * (1 + (1 - gt) * 0.9), cx = bw / 2, cy = bh * 0.47;
        gl?.draw(bw, bh, dpr, cx, cy, R, G.lat0, G.lon0, gt);
        if (over.width !== W || over.height !== H) { over.width = W; over.height = H; }
        octx.setTransform(dpr, 0, 0, dpr, 0, 0);
        octx.clearRect(0, 0, bw, bh);
        G.drawn = gt > 0;
        const gs: Soma[] = [];
        if (gt > 0) {
          octx.globalCompositeOperation = "lighter";
          octx.lineCap = "round";
          const at = (lat: number, lon: number, lift = 1) => {
            const q = onGlobe(lat, lon, G.lat0, G.lon0, cx, cy, R * lift);
            return { ...q, vis: q.z > 0 || Math.hypot(q.x - cx, q.y - cy) > R };
          };
          const glow = (x: number, y: number, r: number, rgb: string, a: number) => {
            const g = octx.createRadialGradient(x, y, 0, x, y, r);
            g.addColorStop(0, `rgba(255,250,235,${a})`); g.addColorStop(0.35, `rgba(${rgb},${a * 0.55})`); g.addColorStop(1, `rgba(${rgb},0)`);
            octx.fillStyle = g; octx.beginPath(); octx.arc(x, y, r, 0, 7); octx.fill();
          };
          // the route: great circles lifted off the ground, with impulses running along them
          const route = hubs.filter((p) => p.route);
          route.slice(1).forEach((p, i) => {
            const a = route[i];
            const arc = greatCircle(a.lat, a.lon, p.lat, p.lon, 64).map(([la, lo, lift]) => at(la, lo, lift));
            octx.strokeStyle = `rgba(${GOLD},${0.5 * gt})`;
            octx.lineWidth = 1.4;
            octx.beginPath();
            let pen = false;
            for (const q of arc) { if (!q.vis) { pen = false; continue; } if (pen) octx.lineTo(q.x, q.y); else { octx.moveTo(q.x, q.y); pen = true; } }
            octx.stroke();
            if (!reduce.current) for (const off of [0, 0.5]) {
              const t = (time * 0.2 + i * 0.37 + off) % 1, q = arc[Math.round(t * 64)];
              if (q.vis) glow(q.x, q.y, 6, GOLD, 0.9 * gt * Math.sin(Math.PI * t));
            }
          });
          hubs.forEach((hb, hi) => {
            const q = at(hb.lat, hb.lon);
            const a = smooth(-0.02, 0.18, q.z) * gt;
            if (a <= 0.01) return;
            const rgb = hb.heart ? PINK : GOLD, br = 1 + 0.14 * Math.sin(time * 1.6 + hi);
            glow(q.x, q.y, 18 * br, rgb, 0.65 * a);
            octx.fillStyle = `rgba(255,248,230,${0.95 * a})`;
            octx.beginPath(); octx.arc(q.x, q.y, 3.2, 0, 7); octx.fill();
            octx.strokeStyle = `rgba(${rgb},${0.95 * a})`;
            octx.lineWidth = 1.5;
            octx.beginPath(); octx.arc(q.x, q.y, 7, 0, 7); octx.stroke();
            if (q.z > 0.12) gs.push({ x: q.x, y: q.y, hub: hi, node: null });
          });
          octx.globalCompositeOperation = "source-over";
        }
        if (gt > 0.5) {
          somas.current = gs;
          link(octx, gs, time, gt);
          // labels: only the places, on the side of the globe facing you
          const taken: number[][] = [];
          pins.forEach((p, i) => {
            const el = pinEls.current[i];
            if (!el) return;
            const hb = hubs[p.hub];
            let show = false, left = false, x = -99, y = -99;
            if (p.node == null) {
              const q = onGlobe(hb.lat, hb.lon, G.lat0, G.lon0, cx, cy, R);
              x = q.x; y = q.y; left = x > cx + R * 0.35;
              const tw = hb.name.length * 7.4 + 18, r = left ? [x - tw - 4, y - 9, x - 8, y + 9] : [x + 8, y - 9, x + tw + 4, y + 9];
              show = q.z > 0.15 && gt > 0.7 && !taken.some((t) => r[0] < t[2] && r[2] > t[0] && r[1] < t[3] && r[3] > t[1]);
              if (show) taken.push(r);
            }
            el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
            el.classList.toggle("show", show);
            el.classList.toggle("left", left);
          });
        }
      }
      if (gt >= 0.999) return; // the flat map is fully hidden: nothing more to draw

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
        const [slot, under] = best(e, ratio < 0.3 ? 4 : ratio < 0.6 ? 2 : 1);
        if (!slot) continue;
        const blend = reduce.current ? 1 : clamp((now - slot.t) / 380, 0, 1);
        if (blend < 1) dirty.current = true;
        // draw only the part on screen (big pictures at deep zoom)
        const X0 = sx(L.x0), Y0 = sy(L.y0), pw = (sx(L.x1) - X0), ph = (sy(L.y1) - Y0);
        const cx0 = clamp(-X0 / pw, 0, 1), cy0 = clamp(-Y0 / ph, 0, 1), cx1 = clamp((bw - X0) / pw, 0, 1), cy1 = clamp((bh - Y0) / ph, 0, 1);
        if (cx1 <= cx0 || cy1 <= cy0) continue;
        const put = (im: HTMLImageElement) => {
          const iw = im.naturalWidth, ih = im.naturalHeight;
          ctx.drawImage(im, cx0 * iw, cy0 * ih, (cx1 - cx0) * iw, (cy1 - cy0) * ih, X0 + cx0 * pw, Y0 + cy0 * ph, (cx1 - cx0) * pw, (cy1 - cy0) * ph);
        };
        if (blend < 1 && under) { put(under.img); ctx.globalAlpha = a * blend; }
        put(slot.img);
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
      const fs0: Soma[] = [];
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
            if (born > 0.5) fs0.push({ x: nx, y: ny, hub: hi, node: ni });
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
        if (born > 0.5) fs0.push({ x: hx, y: hy, hub: hi, node: null });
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
      // At rest, a soft ring visits one place after another, slowly, as if to say "these open".
      let look = -1;
      const rest = now - Math.max(act.current, t0.current + 2600);
      if (!reduce.current && gt <= 0.5 && !sel && !spOnRef.current && intro >= 1 && rest > 3000 && nearT.current == null) {
        const seenHubs = hubs.map((hb, i) => ({ i, x: sx(hb.x), y: sy(hb.y) })).filter((q) => q.x > 20 && q.y > 20 && q.x < bw - 20 && q.y < bh - 60);
        if (seenHubs.length) {
          const P = 4200, n = Math.floor((rest - 3000) / P), ph = ((rest - 3000) % P) / P;
          const q = seenHubs[n % seenHubs.length], rgb = hubs[q.i].heart ? PINK : GOLD;
          const env = Math.sin(Math.PI * clamp(ph / 0.8, 0, 1)); // in and out, then a pause before the next place
          for (const off of [0, 0.35]) {
            const r = clamp((ph - off * 0.5) / 0.8, 0, 1);
            if (r <= 0) continue;
            ctx.strokeStyle = `rgba(${rgb},${0.6 * env * (1 - r)})`;
            ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.arc(q.x, q.y, 9 + r * 30, 0, 7); ctx.stroke();
          }
          if (ph > 0.08 && ph < 0.75) look = pinStart[q.i];
        }
      }
      ctx.globalCompositeOperation = "source-over";
      if (gt <= 0.5) { somas.current = fs0; link(ctx, fs0, time, 1); }

      // Labels (HTML, crisp and clickable): placed, then hidden where they would overlap.
      const taken: number[][] = [];
      const hit = (x0: number, y0: number, x1: number, y1: number) => taken.some((r) => x0 < r[2] && x1 > r[0] && y0 < r[3] && y1 > r[1]);
      const small = bw < 520;
      const fs = small ? 6.6 : 7.4; // px per letter, roughly
      // Sponsors: while their layer is on, a teal diamond each, labelled first so they win any overlap.
      const spShow = spOnRef.current && gt <= 0.5;
      spList.forEach((q, i) => {
        const el = spEls.current[i];
        if (!el) return;
        const x = sx(q.x), y = sy(q.y);
        let show = spShow && x > -20 && y > -20 && x < bw + 20 && y < bh + 20;
        // Layer off: a faint diamond only, no name, as a hint that there is more to press.
        if (!spOnRef.current && gt <= 0.5 && x > -10 && y > -10 && x < bw + 10 && y < bh + 10) {
          ctx.fillStyle = `rgba(${TEAL},0.5)`;
          ctx.beginPath(); ctx.moveTo(x, y - 3.2); ctx.lineTo(x + 3.2, y); ctx.lineTo(x, y + 3.2); ctx.lineTo(x - 3.2, y); ctx.closePath(); ctx.fill();
        }
        if (show) {
          const on = spSelRef.current === i, r0 = on ? 6.5 : 5;
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          pulse(x, y, on ? 22 : 15, TEAL, 0.55);
          ctx.restore();
          ctx.fillStyle = `rgba(${TEAL},0.95)`;
          ctx.beginPath(); ctx.moveTo(x, y - r0); ctx.lineTo(x + r0, y); ctx.lineTo(x, y + r0); ctx.lineTo(x - r0, y); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = "rgba(240,255,252,0.9)"; ctx.lineWidth = 1;
          ctx.stroke();
        }
        const tw = q.name.length * fs + 18, th = 18;
        let left = x > bw * 0.72;
        if (!left && x + tw > bw - 6) left = true;
        if (left && x - tw < 6) left = false;
        const r = left ? [x - tw - 4, y - th / 2, x - 8, y + th / 2] : [x + 8, y - th / 2, x + tw + 4, y + th / 2];
        if (show && spSelRef.current !== i && hit(r[0], r[1], r[2], r[3])) show = false;
        if (show) taken.push(r);
        el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
        el.classList.toggle("show", show);
        el.classList.toggle("left", left);
      });
      const ordered = pins.map((p, i) => ({ ...p, i })).sort((a, c) => {
        const pa = (sel && a.hub === sel.hub ? 0 : 2) + (a.node == null ? 0 : 1), pc = (sel && c.hub === sel.hub ? 0 : 2) + (c.node == null ? 0 : 1);
        return pa - pc;
      });
      for (const p of gt > 0.5 ? [] : ordered) {
        const el = pinEls.current[p.i];
        if (!el) continue;
        const hb = hubs[p.hub];
        const x = sx(p.p.x), y = sy(p.p.y);
        let show = x > -20 && y > -20 && x < bw + 20 && y < bh + 20 && (!spOnRef.current || p.node == null);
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
        el.classList.toggle("look", show && p.i === look);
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
      const z = close && v.k > 12 ? near : -1;
      if (z !== zoneRef.current && !fly.current) { zoneRef.current = z; setZone(z); }
      if (H0.where && (now - lastHud > 250 || dirty.current)) {
        lastHud = now;
        let t = "";
        if (close) t = " · " + localTime(hubs[near].tz);
        H0.where.textContent = `${fmtLat(lat)} · ${fmtLon(lon)}${t}`;
      }
    };
    let lastHud = 0;
    raf = requestAnimationFrame(frame);
    // Out of sight for more than 10 seconds: when it comes back into view, it zooms back out to the world.
    let hiddenAt = 0;
    const io = new IntersectionObserver(([en]) => {
      visible.current = en.isIntersecting;
      if (en.isIntersecting) { const first = !t0.current; if (first) t0.current = performance.now(); arrive(first); }
      if (!en.isIntersecting) hiddenAt = performance.now();
      else if (hiddenAt && performance.now() - hiddenAt > 10000 && !fullRef.current) { hiddenAt = 0; setTimeout(() => backHome.current?.(), 350); }
      else hiddenAt = 0;
      dirty.current = true;
    }, { threshold: 0.01 });
    io.observe(canvas);
    return () => { cancelAnimationFrame(raf); io.disconnect(); near.disconnect(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layers, hubs, sponsors, w, h, fix, setView]);

  // Pointer: drag (with a glide when let go), pinch, double tap.
  const pts = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ d: number } | null>(null);
  const trail = useRef<{ x: number; y: number; t: number }[]>([]);
  const lastTap = useRef(0);
  const local = (e: { clientX: number; clientY: number }) => {
    const r = box.current!.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (sizeRef.current.bw / r.width), y: (e.clientY - r.top) * (sizeRef.current.bh / r.height) };
  };
  const gdrag = useRef<{ x: number; y: number } | null>(null); // dragging the globe round
  const click = useRef<{ x: number; y: number; t: number } | null>(null);
  const toGlobe = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // The place under a click or tap: the one the cursor line points at, else the nearest within a finger's reach.
  const placeAt = (p: { x: number; y: number }, reach: number) => {
    if (nearT.current) return nearT.current;
    let best: Soma | null = null, bd = reach;
    for (const q of somas.current) { const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; best = q; } }
    return best;
  };
  // Touch goes through the touch listeners below, which call these same three with the finger's numbers.
  const capture = (e: React.PointerEvent) => { if (e.pointerType !== "touch") box.current!.setPointerCapture(e.pointerId); };
  const down = (e: React.PointerEvent, fromTouch = false) => {
    if (e.pointerType === "touch" && !fromTouch) return;
    seen();
    // a finger may start a drag or a pinch on a place's name; a mouse on a name just clicks it
    if ((e.target as HTMLElement).closest(fromTouch ? "button:not(.dm-pin), a, .dm-card" : "button, a, .dm-card")) return;
    clearTimeout(toGlobe.current);
    click.current = { x: e.clientX, y: e.clientY, t: performance.now() };
    const G = globeRef.current;
    if (G.on) {
      capture(e);
      pts.current.set(e.pointerId, local(e));
      if (pts.current.size === 2) { const [a, c] = [...pts.current.values()]; pinch.current = { d: Math.hypot(a.x - c.x, a.y - c.y) }; }
      else gdrag.current = local(e);
      G.idle = performance.now(); G.aim = null;
      return;
    }
    ease0.current = null;
    capture(e);
    fly.current = null; glide.current = null;
    const p = local(e);
    pts.current.set(e.pointerId, p);
    trail.current = [{ ...p, t: performance.now() }];
    if (pts.current.size === 2) { const [a, c] = [...pts.current.values()]; pinch.current = { d: Math.hypot(a.x - c.x, a.y - c.y) }; }
    const now = performance.now();
    // a second finger is a pinch, not a double tap
    if (pts.current.size === 1) {
      if (e.pointerType !== "mouse" && now - lastTap.current < 300) zoomBy(2.2, p.x, p.y);
      lastTap.current = now;
    }
  };
  const move = (e: React.PointerEvent, fromTouch = false) => {
    if (e.pointerType === "touch" && !fromTouch) return;
    if (e.pointerType === "mouse" && !coarse) { hover.current = local(e); dirty.current = true; }
    const prev = pts.current.get(e.pointerId);
    if (!prev) return;
    const p = local(e);
    pts.current.set(e.pointerId, p);
    const G = globeRef.current;
    if (G.on) {
      const { bw, bh } = sizeRef.current, R = Math.min(bw, bh) * 0.42 * G.g;
      if (pts.current.size >= 2 && pinch.current) {
        const [a, c] = [...pts.current.values()], d = Math.hypot(a.x - c.x, a.y - c.y);
        G.g = clamp(G.g * d / pinch.current.d, 0.7, 2.6); pinch.current.d = d;
      } else if (gdrag.current) {
        const D = 180 / Math.PI;
        G.lon0 -= ((p.x - prev.x) / R) * D;
        G.lat0 = clamp(G.lat0 + ((p.y - prev.y) / R) * D, -75, 75);
      }
      G.idle = performance.now();
      dirty.current = true;
      return;
    }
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
  const up = (e: React.PointerEvent, fromTouch = false) => {
    if (e.pointerType === "touch" && !fromTouch) return;
    const ck = click.current;
    click.current = null;
    const isClick = ck && e.type === "pointerup" && Math.hypot(e.clientX - ck.x, e.clientY - ck.y) < 6 && performance.now() - ck.t < 400;
    const G = globeRef.current;
    if (G.on) {
      pts.current.delete(e.pointerId);
      if (pts.current.size < 2) pinch.current = null;
      if (!pts.current.size) gdrag.current = null;
      G.idle = performance.now();
      if (isClick) { const q = placeAt(local(e), e.pointerType === "mouse" ? 30 : 44); if (q) go({ hub: q.hub, node: q.node }); }
      return;
    }
    if (isClick && fromTouch && (e.target as HTMLElement).closest(".dm-pin")) { pts.current.delete(e.pointerId); return; } // its button opens it
    if (isClick && pts.current.size <= 1) {
      // a click on a place flies there; a click on the open sea of the whole map turns it into a globe
      const q = placeAt(local(e), e.pointerType === "mouse" ? 0 : 36);
      if (q) { pts.current.delete(e.pointerId); go({ hub: q.hub, node: q.node }); return; }
      if (!awayRef.current && glOk) toGlobe.current = setTimeout(enterGlobe, 280);
    }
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
  // Touch, with the browser's own listeners so the page can be told no: on the page, one finger sideways moves the map
  // and up or down scrolls the page as usual; two fingers always pinch the map. In full screen one finger moves it any way.
  const touchFns = useRef({ down, move, up });
  touchFns.current = { down, move, up };
  useEffect(() => {
    const el = box.current!;
    let mode: "" | "wait" | "map" | "page" = "";
    let x0 = 0, y0 = 0;
    const as = (t: Touch, type: string, target: EventTarget | null) =>
      ({ pointerId: 1e4 + t.identifier, clientX: t.clientX, clientY: t.clientY, pointerType: "touch", type, target }) as unknown as React.PointerEvent;
    const onUI = (e: TouchEvent) => !!(e.target as HTMLElement).closest("button:not(.dm-pin), a, .dm-card");
    const start = (e: TouchEvent) => {
      lastTouch.current = performance.now();
      if (mode === "" && onUI(e)) { seen(); return; }
      const F = touchFns.current;
      if (e.touches.length >= 2) {
        if (!e.cancelable) return; // the page is already scrolling: let it finish
        e.preventDefault();
        mode = "map";
        for (const t of Array.from(e.touches)) if (!pts.current.has(1e4 + t.identifier)) F.down(as(t, "pointerdown", e.target), true);
        return;
      }
      const t = e.changedTouches[0];
      x0 = t.clientX; y0 = t.clientY;
      mode = fullRef.current ? "map" : "wait";
      F.down(as(t, "pointerdown", e.target), true);
    };
    const move = (e: TouchEvent) => {
      if (mode === "" || mode === "page") return;
      if (mode === "wait") {
        const t = e.touches[0], dx = t.clientX - x0, dy = t.clientY - y0;
        if (Math.hypot(dx, dy) < 6) return;
        if (Math.abs(dx) > Math.abs(dy) * 1.1 && e.cancelable) mode = "map";
        else { mode = "page"; pts.current.clear(); pinch.current = null; click.current = null; return; }
      }
      if (e.cancelable) e.preventDefault();
      // Two fingers on the flat map: one step from both fingers at once (zoom about where they were, follow where they go)
      const two = Array.from(e.touches).filter((t) => pts.current.has(1e4 + t.identifier)).slice(0, 2);
      if (two.length === 2 && !globeRef.current.on) {
        const [A, B] = two.map((t) => ({ id: 1e4 + t.identifier, was: pts.current.get(1e4 + t.identifier)!, now: local(t) }));
        for (const q of [A, B]) pts.current.set(q.id, q.now);
        const d0 = Math.hypot(A.was.x - B.was.x, A.was.y - B.was.y), d1 = Math.hypot(A.now.x - B.now.x, A.now.y - B.now.y);
        if (d0 < 1) return;
        const m0x = (A.was.x + B.was.x) / 2, m0y = (A.was.y + B.was.y) / 2, m1x = (A.now.x + B.now.x) / 2, m1y = (A.now.y + B.now.y) / 2;
        const v = view.current, k = clamp(v.k * d1 / d0, kMin, MAX_K), sc = k / v.k;
        fly.current = null; glide.current = null; ease0.current = null;
        setView({ k, x: m1x - (m0x - v.x) * sc, y: m1y - (m0y - v.y) * sc });
        if (pinch.current) pinch.current.d = d1;
        return;
      }
      for (const t of Array.from(e.changedTouches)) touchFns.current.move(as(t, "pointermove", e.target), true);
    };
    const end = (e: TouchEvent) => {
      lastTouch.current = performance.now();
      for (const t of Array.from(e.changedTouches))
        if (pts.current.has(1e4 + t.identifier)) touchFns.current.up(as(t, e.type === "touchcancel" ? "pointercancel" : "pointerup", e.target), true);
      if (!e.touches.length) mode = "";
    };
    // Safari's own pinch: never zoom the page from inside the map
    const gesture = (e: Event) => e.preventDefault();
    el.addEventListener("touchstart", start, { passive: false });
    el.addEventListener("touchmove", move, { passive: false });
    el.addEventListener("touchend", end);
    el.addEventListener("touchcancel", end);
    el.addEventListener("gesturestart", gesture, { passive: false } as AddEventListenerOptions);
    return () => {
      el.removeEventListener("touchstart", start);
      el.removeEventListener("touchmove", move);
      el.removeEventListener("touchend", end);
      el.removeEventListener("touchcancel", end);
      el.removeEventListener("gesturestart", gesture);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Ctrl/⌘ + wheel (and trackpad pinch) zooms; a plain wheel scrolls the page and shows a hint.
  useEffect(() => {
    const el = box.current!;
    let t: ReturnType<typeof setTimeout>;
    // In full screen a plain wheel zooms too. A mouse wheel notch eases in; a trackpad pinch follows the fingers.
    const wheel = (e: WheelEvent) => {
      if (!(e.ctrlKey || e.metaKey || fullRef.current)) { setHint(true); clearTimeout(t); t = setTimeout(() => setHint(false), 1600); return; }
      e.preventDefault();
      seen();
      const G = globeRef.current;
      if (G.on) { G.g = clamp(G.g * Math.exp(-e.deltaY * (e.deltaMode ? 0.04 : 0.0022)), 0.7, 2.6); G.idle = performance.now(); dirty.current = true; return; }
      fly.current = null; glide.current = null;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) * (sizeRef.current.bw / r.width), py = (e.clientY - r.top) * (sizeRef.current.bh / r.height);
      const notch = e.deltaMode !== 0 || (Math.abs(e.deltaY) >= 50 && Number.isInteger(e.deltaY) && !e.ctrlKey);
      const f = Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : notch ? 0.0035 : 0.0028));
      if (notch && !reduce.current) { ease0.current = { k: clamp((ease0.current?.k ?? view.current.k) * f, kMin, MAX_K), px, py }; dirty.current = true; return; }
      ease0.current = null;
      const v = view.current;
      const k = clamp(v.k * f, kMin, MAX_K), s = k / v.k;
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

  preload("/map/deep/world@16.webp", { as: "image", fetchPriority: "high" });
  preload("/map/deep/world@4.webp", { as: "image" });
  const active = sel ? sel.hub : zone; // the place whose points show in the second row
  const spCard = spSel != null ? spList[spSel] : null;
  const card = sel ? (sel.node != null ? { kicker: hubs[sel.hub].name, ...hubs[sel.hub].nodes[sel.node] } : { kicker: hubs[sel.hub].country, ...hubs[sel.hub] }) : null;
  const countries = new Set(hubs.map((p) => p.country)).size;
  const points = hubs.reduce((n, p) => n + p.nodes.length, 0);

  return (
    <div className={`dm${full ? " full" : ""}${coarse ? " touch" : ""}${spList.length ? " has-sp" : ""}`}>
      <div className="dm-head">
        <h2 className="title">{title}</h2>
        <span className="label">{hubs.length} places · {points} points · {countries} countries</span>
      </div>
      <div
        className={`dm-stage${spOn || (active >= 0 && hubs[active].nodes.length) ? " two" : ""}${globe ? " globe" : ""}`}
        ref={box}
        onPointerDown={(e) => down(e)}
        onPointerMove={(e) => move(e)}
        onPointerUp={(e) => up(e)}
        onPointerCancel={(e) => up(e)}
        onPointerLeave={() => { hover.current = null; dirty.current = true; }}
        onDoubleClick={(e) => { if (performance.now() - lastTouch.current < 900) return; clearTimeout(toGlobe.current); if (globeRef.current.on) return; const p = local(e); zoomBy(2.2, p.x, p.y); }}
      >
        <canvas ref={gcv} className="dm-canvas dm-globe" aria-hidden="true" />
        <canvas ref={cv} className="dm-canvas" aria-label="Map of the places I have lived and worked" role="img" />
        <canvas ref={ocv} className="dm-canvas dm-over" aria-hidden="true" />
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

        {spList.length > 0 && (
          <div className="dm-pins">
            {spList.map((q, i) => (
              <button key={i} ref={(el) => { spEls.current[i] = el; }} type="button" tabIndex={spOn ? 0 : -1}
                className={`dm-pin sp${spSel === i ? " on" : ""}`} onClick={() => goSponsor(i)} aria-label={`${q.name}: fly there`}>
                <span>{q.name}</span>
              </button>
            ))}
          </div>
        )}

        <nav ref={trailEl} className="dm-trail" aria-label="Where you are on the map">
          <button type="button" className={`dm-crumb world${away || globe ? " back" : " here"}`} onClick={whole} aria-label="Back to the whole map">
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" strokeWidth="1.3" /><path d="M1.8 8h12.4M8 1.8c2 2 2 10.4 0 12.4M8 1.8c-2 2-2 10.4 0 12.4" fill="none" stroke="currentColor" strokeWidth="1.1" /></svg>
            {away || globe ? "All places" : "The world"}
          </button>
          {spOn && (
            <>
              <i className="dm-sep" aria-hidden="true">›</i>
              <button type="button" className={`dm-crumb sp${spSel == null ? " here" : ""}`} onClick={() => { setSpSel(null); whole(); }}>{sponsors!.title}</button>
            </>
          )}
          {spOn && spSel != null && (
            <>
              <i className="dm-sep" aria-hidden="true">›</i>
              <span className="dm-crumb here" key={`sp${spSel}`}>{spList[spSel].name}</span>
            </>
          )}
          {!spOn && active >= 0 && (
            <>
              <i className="dm-sep" aria-hidden="true">›</i>
              <button type="button" key={`z${active}`} className={`dm-crumb${sel && sel.node == null ? " here" : ""}`} onClick={() => go({ hub: active, node: null })}>{hubs[active].name}</button>
            </>
          )}
          {!spOn && sel && sel.node != null && (
            <>
              <i className="dm-sep" aria-hidden="true">›</i>
              <span className="dm-crumb here" key={`n${sel.hub}-${sel.node}`}>{hubs[sel.hub].nodes[sel.node].name}</span>
            </>
          )}
        </nav>
        <div className="dm-hud" aria-hidden="true">
          <b ref={(el) => { hud.current.exp = el; }}>10<sup>7</sup> m</b>
          <span className="dm-place" hidden ref={(el) => { hud.current.place = el; }} />
          <span className="dm-where" ref={(el) => { hud.current.where = el; }} />
          <span className="dm-scale"><i ref={(el) => { hud.current.bar = el; }} /><em ref={(el) => { hud.current.dist = el; }} /></span>
        </div>
        <div className="dm-top">
          {glOk && (
            <button type="button" className={`dm-full dm-3d${globe ? " on" : ""}`} onClick={() => (globe ? whole() : enterGlobe())} aria-pressed={globe} aria-label={globe ? "Back to the flat map" : "Turn the map into a 3D globe"}>
              {globe
                ? <><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="1.5" y="3.5" width="13" height="9" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.3" /><path d="M1.5 8h13M6 3.5v9M10 3.5v9" fill="none" stroke="currentColor" strokeWidth="1" /></svg><span> Flat map</span></>
                : <><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" strokeWidth="1.3" /><ellipse cx="8" cy="8" rx="2.6" ry="6.2" fill="none" stroke="currentColor" strokeWidth="1" /><path d="M2.3 5.5h11.4M2.3 10.5h11.4" fill="none" stroke="currentColor" strokeWidth="1" /></svg><span> 3D globe</span></>}
            </button>
          )}
          {spList.length > 0 && (
            <button type="button" className={`dm-full dm-spb${spOn ? " on" : ""}`} onClick={toggleSponsors} aria-pressed={spOn} aria-label={spOn ? "Hide the sponsors" : "Show the sponsors I secured"}>
              <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M8 1.8 14.2 8 8 14.2 1.8 8Z" fill={spOn ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.4" /></svg>
              <span> Sponsors</span><em>{spList.length}</em>
            </button>
          )}
          <button type="button" className="dm-full" onClick={() => setFull((f) => !f)} aria-label={full ? "Leave full screen" : "Open the map in full screen"}>
            {full ? <>✕<span> Close</span></> : <>⤢<span> Full screen</span></>}
          </button>
        </div>

        <div className={`dm-card${card || spCard ? " show" : ""}${spCard ? " sp" : ""}`} key={spCard ? `sp${spSel}` : sel ? `${sel.hub}-${sel.node}` : "none"}>
          {spCard && (
            <>
              <div>
                <span className="dm-kicker"><i style={{ background: `rgb(${TEAL})` }} />{sponsors!.kicker}</span>
                <b>{spCard.name}</b>
                <span className="dm-line">{spCard.line}</span>
                <span className="dm-ll">{spCard.where} · {fmtLat(spCard.lat)} · {fmtLon(spCard.lon)}</span>
              </div>
              <button type="button" className="dm-x" onClick={() => setSpSel(null)} aria-label="Close">×</button>
            </>
          )}
          {!spCard && card && (
            <>
              {card.photo && <img src={card.photo} alt="" />}
              <div>
                <span className="dm-kicker"><i style={{ background: hubs[sel!.hub].heart ? `rgb(${PINK})` : `rgb(${GOLD})` }} />{card.kicker}</span>
                <b>{card.name}</b>
                <span className="dm-line">{card.line}</span>
                <span className="dm-ll">{fmtLat(card.lat)} · {fmtLon(card.lon)}</span>
              </div>
              <button type="button" className="dm-x" onClick={() => (sel && sel.node != null ? go({ hub: sel.hub, node: null }) : whole())} aria-label="Close: one step back">×</button>
            </>
          )}
        </div>

        <div className="dm-bottom">
          <div className="dm-rows">
            {spOn && (
              <div className="dm-chips dm-sub dm-spr" key="sp">
                {sponsors?.total && <span className="dm-sptotal">{sponsors.total}</span>}
                {spList.map((q, i) => (
                  <button key={i} type="button" className={`dm-chip${spSel === i ? " on" : ""}`} style={{ "--j": i } as React.CSSProperties} onClick={() => goSponsor(i)}>
                    <i style={{ background: `rgb(${TEAL})` }} />{q.name}
                  </button>
                ))}
              </div>
            )}
            {!spOn && active >= 0 && hubs[active].nodes.length > 0 && (
              <div className="dm-chips dm-sub" key={`sub${active}`}>
                {hubs[active].nodes.map((n, ni) => {
                  const on = sel && sel.hub === active && sel.node === ni;
                  return (
                    <button key={ni} type="button" className={`dm-chip${on ? " on" : ""}`} style={{ "--j": ni } as React.CSSProperties} onClick={() => go({ hub: active, node: ni })}>
                      <i style={{ background: hubs[active].heart ? `rgb(${PINK})` : `rgb(${GOLD})` }} />{n.name}
                    </button>
                  );
                })}
              </div>
            )}
            <div className="dm-chips dm-zones" ref={chipRow}>
              {hubs.map((hb, hi) => (
                <button key={hi} type="button" className={`dm-chip hub${active === hi ? " on" : ""}`} onClick={() => go({ hub: hi, node: null })}>
                  <i style={{ background: hb.heart ? `rgb(${PINK})` : `rgb(${GOLD})` }} />{hb.name}<em>{hb.nodes.length}</em>
                </button>
              ))}
            </div>
          </div>
          <div className="dm-zoom">
            <button type="button" className="dm-btn" onClick={() => zoomBy(2.4)} aria-label="Zoom in">+</button>
            <button type="button" className="dm-btn" onClick={() => zoomBy(1 / 2.4)} aria-label="Zoom out">−</button>
          </div>
        </div>
        <div className={`dm-hint${hint ? " show" : ""}`} aria-hidden="true">Ctrl or ⌘ + scroll to zoom · or open full screen</div>
        <div className={`dm-guide${guide ? " lit" : ""}`} aria-hidden="true">
          <i className={coarse ? "pinch" : ""}><b /><b /></i>
          {coarse ? "Swipe sideways to move · pinch to zoom" : `Drag to move · ${mac ? "⌘" : "Ctrl"} + scroll to zoom`}
        </div>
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
