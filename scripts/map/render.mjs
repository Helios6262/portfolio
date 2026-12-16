// Draws every picture of the deep-zoom places map: the world at night, the continents, the regions and the
// glowing street webs of each place, into public/map/deep/*.webp, and lists them in lib/map-layers.json.
// Run once after scripts/map/fetch.py:  node scripts/map/render.mjs <spots-dir> <natural-earth-dir> [only-id ...]
// Drawing happens in the browser canvas of the Playwright Chromium. Nothing here runs at build time.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
// Playwright is not a dependency of the site: use the copy installed on this machine (or `npm i -g playwright`).
const require = createRequire(import.meta.url);
const { chromium } = (() => { try { return require("playwright"); } catch { return require(require.resolve("playwright", { paths: [process.env.PLAYWRIGHT_DIR || "/opt/node-tools/node_modules"] })); } })();

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const [spotsDir, neDir, ...only] = process.argv.slice(2);
const F = JSON.parse(fs.readFileSync(path.join(root, "lib/map-frame.json"), "utf8"));
const D = Math.PI / 180;
const PER_RAD = F.W / ((F.lon1 - F.lon0) * D);
const m = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * D) / 2));
const X = (lon) => (lon - F.lon0) * D * PER_RAD;
const Y = (lat) => F.H / 2 - (m(lat) - m(F.latC)) * PER_RAD;
const perKm = (lat) => PER_RAD / (6371 * Math.cos(lat * D));

// Natural Earth: land, cities, urban areas, roads (for the world, continent and area pictures).
const ne = (n) => JSON.parse(fs.readFileSync(path.join(neDir, `ne_10m_${n}.geojson`), "utf8")).features;
let NE = null;
const loadNE = () => (NE ??= { land: ne("land"), urban: ne("urban_areas"), places: ne("populated_places_simple"), roads: ne("roads") });

// Pictures from Natural Earth, coarse to fine. Box = [lonW, latS, lonE, latN].
const BIG = [
  { id: "world", box: [F.lon0, null, F.lon1, null], px: 6784, level: "world" }, // reaches East Asia (Melasta, Shenzhen)
  { id: "na", box: [-136, 12, -58, 62], px: 4096, level: "continent" },
  { id: "eu", box: [-12, 35, 24, 57], px: 4096, level: "continent" },
  { id: "ea", box: [100, 14, 126, 34], px: 3072, level: "continent" },
  { id: "mx-area", box: [-109, 16.5, -97.5, 24.5], px: 3072, level: "area" },
  { id: "pnw-area", box: [-130.5, 46.5, -119.5, 52], px: 3072, level: "area" },
  { id: "es-area", box: [-10, 40.5, 0.5, 45], px: 3072, level: "area" },
  { id: "ce-area", box: [5, 47.5, 16.5, 52.5], px: 3072, level: "area" },
];
const spots = JSON.parse(fs.readFileSync(path.join(root, "scripts/map/spots.json"), "utf8")).spots;

function boxFrame(lonW, latS, lonE, latN) {
  const x0 = X(lonW), x1 = X(lonE);
  const y0 = latN == null ? 0 : Y(latN), y1 = latS == null ? F.H : Y(latS);
  return { x0, y0, x1, y1 };
}

// Rank of each road class: brightness and width of its fibre.
const RANK = { motorway: 5, trunk: 4.6, primary: 4, secondary: 3.3, tertiary: 2.7, residential: 2, living_street: 1.8, unclassified: 1.9, unknown: 1.6,
  service: 1.25, pedestrian: 1.3, footway: 0.9, path: 0.85, track: 1.0, cycleway: 0.9, steps: 0.7, bridleway: 0.8 };

function job(spec) {
  const fr = spec.frame, s = spec.px / (fr.x1 - fr.x0);
  const W = spec.px, H = Math.round((fr.y1 - fr.y0) * s);
  // The globe's skin is a plain longitude/latitude picture of the whole Earth; everything else is in the map's Mercator frame.
  const P = spec.eq ? (lon, lat) => [((lon + 180) / 360) * W, ((90 - lat) / 180) * H] : (lon, lat) => [(X(lon) - fr.x0) * s, (Y(lat) - fr.y0) * s];
  const inBox = (lon, lat, pad = 0.2) => lon > spec.lw - pad && lon < spec.le + pad && lat > spec.ls - pad && lat < spec.ln + pad;
  const out = { W, H, pxPerKm: perKm(spec.latMid) * s, level: spec.level, polys: [], urban: [], places: [], roads: [], lines: [] };
  const flat = (ring) => { const a = []; for (const [lon, lat] of ring) { const [x, y] = P(lon, lat); a.push(+x.toFixed(1), +y.toFixed(1)); } return a; };
  if (spec.ne || spec.level === "region") {
    const N = loadNE();
    const near = (coords) => coords.some(([lon, lat]) => inBox(lon, lat, 3));
    for (const f of N.land) for (const poly of f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates)
      if (near(poly[0]) || spec.level === "world") out.polys.push(poly.map(flat));
  }
  out.boost = spec.boost || 1;
  if (spec.ne) {
    const N = loadNE();
    const near = (coords) => coords.some(([lon, lat]) => inBox(lon, lat, 3));
    for (const f of N.urban) for (const poly of f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates)
      if (near(poly[0])) out.urban.push(poly.map(flat));
    for (const f of N.places) { const [lon, lat] = f.geometry.coordinates; if (inBox(lon, lat, 1)) out.places.push([...P(lon, lat), Math.max(1000, f.properties.pop_max || 0)]); }
    for (const f of N.roads) {
      const g = f.geometry; if (!g) continue;
      const rank = f.properties.type === "Major Highway" ? 4 : f.properties.type === "Secondary Highway" ? 3 : 2;
      for (const l of g.type === "LineString" ? [g.coordinates] : g.coordinates) if (near(l)) out.roads.push([rank, flat(l)]);
    }
  }
  if (spec.lines) for (const [cls, c] of spec.lines) {
    const a = []; for (let i = 0; i < c.length; i += 2) { const [x, y] = P(c[i], c[i + 1]); a.push(+x.toFixed(1), +y.toFixed(1)); }
    out.lines.push([RANK[cls] ?? 1.5, a]);
  }
  return out;
}

// The drawing itself, run inside the page.
function draw(d) {
  const { W, H } = d;
  const mk = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; return c; };
  const cv = mk(), g = cv.getContext("2d");
  g.fillStyle = "#06090d"; g.fillRect(0, 0, W, H);
  const path = (ctx, a) => { ctx.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) ctx.lineTo(a[i], a[i + 1]); };
  const k = Math.min(1, Math.max(0.25, d.W / 4096)); // size of soft things relative to the picture

  // Land: a dark plate with a fine grid of dots, and a faint coast.
  if (d.polys.length) {
    const land = mk(), l = land.getContext("2d");
    l.fillStyle = "#0b1118"; l.beginPath(); for (const poly of d.polys) for (const ring of poly) path(l, ring); l.fill("evenodd");
    g.drawImage(land, 0, 0);
    const dots = mk(), t = dots.getContext("2d");
    const step = d.level === "world" ? 10 : 12;
    t.fillStyle = "#24384a";
    for (let y = step / 2; y < H; y += step) for (let x = step / 2; x < W; x += step) { t.beginPath(); t.arc(x, y, 1.6, 0, 7); t.fill(); }
    t.globalCompositeOperation = "destination-in"; t.drawImage(land, 0, 0);
    g.globalAlpha = 0.75; g.drawImage(dots, 0, 0); g.globalAlpha = 1;
    g.strokeStyle = "rgba(90,130,160,.28)"; g.lineWidth = 1.2; g.beginPath(); for (const poly of d.polys) for (const ring of poly) path(g, ring); g.stroke();
  }

  // City lights, warm: urban areas, cities by population, lit highways.
  const lights = mk(), L = lights.getContext("2d");
  L.globalCompositeOperation = "lighter";
  if (d.urban.length) { L.fillStyle = "rgba(255,170,80,.55)"; L.beginPath(); for (const poly of d.urban) for (const ring of poly) path(L, ring); L.fill("evenodd"); }
  for (const [x, y, pop] of d.places) {
    const r = Math.max(2, Math.pow(pop, 0.33) * 0.09 * (d.level === "world" ? 0.55 : d.level === "continent" ? 0.9 : 1.6));
    const gr = L.createRadialGradient(x, y, 0, x, y, r * 3);
    gr.addColorStop(0, "rgba(255,226,170,.95)"); gr.addColorStop(0.25, "rgba(255,170,80,.45)"); gr.addColorStop(1, "rgba(255,140,60,0)");
    L.fillStyle = gr; L.beginPath(); L.arc(x, y, r * 3, 0, 7); L.fill();
  }
  for (const [rank, a] of d.roads) { L.strokeStyle = `rgba(255,180,100,${0.05 * rank})`; L.lineWidth = rank * 0.5; L.beginPath(); path(L, a); L.stroke(); }
  // Street density glow (the lit city under the streets).
  if (d.lines.length) {
    const den = mk(), q = den.getContext("2d");
    q.globalCompositeOperation = "lighter"; q.lineCap = "round"; q.globalAlpha = Math.min(1, d.boost * 0.8);
    const w = Math.max(2, d.pxPerKm * 0.06);
    for (const [rank, a] of d.lines) { q.strokeStyle = `rgba(255,150,60,${(d.level === "region" ? 0.012 : d.level === "metro" ? 0.006 : 0.0045) * rank})`; q.lineWidth = w * (0.6 + rank * 0.35); q.beginPath(); path(q, a); q.stroke(); }
    L.filter = `blur(${Math.round(Math.max(6, d.pxPerKm * 0.09))}px)`; L.drawImage(den, 0, 0); L.drawImage(den, 0, 0); L.filter = "none";
  }
  g.globalCompositeOperation = "lighter";
  g.filter = `blur(${Math.round(10 * k + 2)}px)`; g.drawImage(lights, 0, 0); g.filter = "none";
  g.globalAlpha = 0.7; g.drawImage(lights, 0, 0); g.globalAlpha = 1;

  // Streets: cool fibres with a glow, bright where they meet (the synapses of the web).
  if (d.lines.length) {
    const fib = mk(), f = fib.getContext("2d");
    f.globalCompositeOperation = "lighter"; f.lineCap = "round"; f.lineJoin = "round";
    const base = d.level === "region" ? 0.55 : d.level === "metro" ? 0.6 : 1.1;
    const sorted = d.lines.slice().sort((a, b) => a[0] - b[0]);
    for (const [rank, a] of sorted) {
      const hot = rank >= 4;
      const A = d.level === "metro" ? 0.6 : d.level === "detail" ? 0.85 : 0.9;
      const B = A * d.boost;
      f.strokeStyle = hot ? `rgba(150,236,255,${Math.min(1, B * (0.2 + 0.12 * rank))})` : `rgba(196,228,255,${Math.min(1, B * (0.06 + 0.12 * rank))})`;
      f.lineWidth = base * (0.45 + rank * 0.32) * Math.sqrt(d.boost);
      f.beginPath(); path(f, a); f.stroke();
    }
    if (d.level !== "region") {
      f.fillStyle = d.level === "detail" ? "rgba(235,250,255,.38)" : "rgba(235,250,255,.45)";
      const r = d.level === "detail" ? 1.5 : 1.0;
      for (const [rank, a] of sorted) if (rank >= 1.8) for (const i of [0, a.length - 2]) { f.beginPath(); f.arc(a[i], a[i + 1], r, 0, 7); f.fill(); }
    }
    g.filter = `blur(${d.level === "detail" ? 5 : 3}px)`; g.globalAlpha = 0.9; g.drawImage(fib, 0, 0);
    g.filter = "none"; g.globalAlpha = 1; g.drawImage(fib, 0, 0);
  }
  g.globalCompositeOperation = "source-over";

  // Soft edges so a finer picture melts into the coarser one under it.
  if (d.level !== "world") {
    const e = Math.round(Math.min(W, H) * 0.14);
    g.globalCompositeOperation = "destination-in";
    const fade = (x0, y0, x1, y1) => { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,1)"); return gr; };
    const mask = mk(), M = mask.getContext("2d");
    M.fillStyle = "#000"; M.fillRect(0, 0, W, H);
    M.globalCompositeOperation = "destination-in";
    for (const [x0, y0, x1, y1] of [[0, 0, e, 0], [W, 0, W - e, 0], [0, 0, 0, e], [0, H, 0, H - e]]) {
      const gr = M.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,1)");
      M.fillStyle = gr; M.fillRect(0, 0, W, H);
    }
    g.drawImage(mask, 0, 0);
    void fade;
  }
  return cv.toDataURL("image/webp", d.level === "world" || d.level === "continent" ? 0.82 : 0.78);
}

const outDir = path.join(root, "public/map/deep");
fs.mkdirSync(outDir, { recursive: true });
const listFile = path.join(root, "lib/map-layers.json");
const list = fs.existsSync(listFile) ? JSON.parse(fs.readFileSync(listFile, "utf8")) : [];
const put = (e) => { const i = list.findIndex((x) => x.id === e.id); if (i >= 0) list[i] = e; else list.push(e); };

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent("<html><body></body></html>");
const order = ["world", "continent", "area", "region", "metro", "detail"];
const specs = [
  { id: "globe", level: "world", px: 4096, ne: true, eq: true, frame: { x0: 0, y0: 0, x1: 2, y1: 1 }, lw: -180, ls: -90, le: 180, ln: 90, latMid: 30 },
  ...BIG.map((b) => {
    const [lw, ls, le, ln] = b.box;
    return { id: b.id, level: b.level, px: b.px, ne: true, frame: boxFrame(lw, ls, le, ln), lw, ls: ls ?? -60, le, ln: ln ?? 80, latMid: ((ls ?? 0) + (ln ?? 60)) / 2 };
  }),
  ...spots.map((s) => {
    const dlat = s.r / 111.32, dlon = s.r / (111.32 * Math.cos(s.lat * D));
    const lw = s.lon - dlon, le = s.lon + dlon, ls = s.lat - dlat, ln = s.lat + dlat;
    return { id: s.id, level: s.level, boost: s.boost, px: s.level === "detail" ? 2048 : 3072, spot: true, frame: boxFrame(lw, ls, le, ln), lw, ls, le, ln, latMid: s.lat };
  }),
];
for (const spec of specs) {
  if (only.length && !only.includes(spec.id)) continue;
  if (spec.spot) spec.lines = JSON.parse(fs.readFileSync(path.join(spotsDir, spec.id + ".json"), "utf8")).lines;
  const data = job(spec);
  const url = await page.evaluate(draw, data);
  const buf = Buffer.from(url.split(",")[1], "base64");
  fs.writeFileSync(path.join(outDir, spec.id + ".webp"), buf);
  const fr = spec.frame;
  if (spec.eq) { console.log(spec.id, data.W + "x" + data.H, (buf.length / 1024).toFixed(0) + " KB (globe, not a map layer)"); continue; }
  put({ id: spec.id, level: spec.level, z: order.indexOf(spec.level), x0: +fr.x0.toFixed(4), y0: +fr.y0.toFixed(4), x1: +fr.x1.toFixed(4), y1: +fr.y1.toFixed(4), px: data.W, h: data.H });
  console.log(spec.id, data.W + "x" + data.H, (buf.length / 1024).toFixed(0) + " KB");
}
list.sort((a, b) => a.z - b.z || a.id.localeCompare(b.id));
fs.writeFileSync(listFile, JSON.stringify(list, null, 0).replace(/\},\{/g, "},\n{") + "\n");
await browser.close();
