// Makes the floating pictures for the windows on the Projects page: a project's own 3D viewer, photographed on a
// transparent background, saved as public/images/cards/<slug>.webp (the project's `cutout` in content/projects.ts).
// Run it against a local copy of the site:
//   npm run build && npm start                                   (in one terminal; serves the site on port 3000)
//   node scripts/make-card-renders.mjs [http://localhost:3000] [slug ...]   (in another; no slug = all of them)
// Then commit the pictures. Needs Playwright with Chromium on the machine that runs it (the site itself does not).
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "public", "images", "cards");

// One line per model. turn: degrees the model is turned to the right of the viewer's opening view.
// lift: degrees the camera is raised. open: a model with moving parts is shown opened.
const SHOTS = [
  { slug: "ter26-cells-board", page: "/projects/engineering/ter26-cells-board/", turn: 55, lift: 0 },
  { slug: "discharge-board", page: "/projects/engineering/discharge-board/", turn: -38, lift: 8 },
  { slug: "composite-container", page: "/projects/engineering/composite-container/", turn: 35, lift: 0, open: true },
];
const LONG = 1000; // pixels on the picture's longer side: three times the widest window on a phone

const args = process.argv.slice(2);
const base = (args.find((a) => a.startsWith("http")) ?? "http://localhost:3000").replace(/\/$/, "");
const only = args.filter((a) => !a.startsWith("http"));
const shots = only.length ? SHOTS.filter((s) => only.includes(s.slug)) : SHOTS;
if (!shots.length) { console.error(`No such model. Known: ${SHOTS.map((s) => s.slug).join(", ")}`); process.exit(1); }

fs.mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
for (const s of shots) {
  const page = await browser.newPage({ viewport: { width: 1500, height: 1200 }, deviceScaleFactor: 2 });
  await page.goto(base + s.page, { waitUntil: "networkidle" });
  await page.locator(".model3d").first().scrollIntoViewIfNeeded();
  await page.waitForSelector(".model3d.ready", { timeout: 60000 });
  await page.waitForTimeout(2200); // the viewer's entrance
  await page.locator(".m3d-full").first().click(); // full screen: the whole model in view, drawn at twice the size
  await page.waitForSelector(".m3d.full");
  await page.waitForTimeout(1500);
  const play = page.locator(".m3d.full .model3d-play");
  if (await play.count()) {
    await page.waitForTimeout(3500); // let a running open or close finish
    const isOpen = /Close/.test((await play.textContent()) ?? "");
    if (!!s.open !== isOpen) { await play.click(); await page.waitForTimeout(4500); }
  }
  // Turn it as a visitor would: in the viewer, a drag as long as the picture is high turns a full circle.
  const box = await page.locator(".m3d.full canvas").boundingBox();
  const dx = (s.turn / 360) * box.height, dy = (s.lift / 360) * box.height;
  if (dx || dy) {
    const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    for (let i = 1; i <= 30; i++) { await page.mouse.move(cx + (dx * i) / 30, cy + (dy * i) / 30); await page.waitForTimeout(12); }
    await page.waitForTimeout(250); // stop under the pointer, so it is not thrown on
    await page.mouse.up();
    await page.waitForTimeout(1800);
  }
  // Read the drawing in the same frame it was made, cut it to the model and scale it down.
  const url = await page.evaluate((long) => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => {
    const gl = document.querySelector(".m3d.full canvas");
    const full = document.createElement("canvas");
    full.width = gl.width; full.height = gl.height;
    const fx = full.getContext("2d");
    fx.drawImage(gl, 0, 0);
    const d = fx.getImageData(0, 0, full.width, full.height).data;
    let x0 = full.width, y0 = full.height, x1 = -1, y1 = -1;
    for (let y = 0; y < full.height; y++) for (let x = 0; x < full.width; x++) {
      if (d[(y * full.width + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    if (x1 < 0) return done(null);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, k = Math.min(1, long / Math.max(w, h));
    // halve it step by step: one big jump down would leave the fine parts jagged
    let src = document.createElement("canvas");
    src.width = w; src.height = h;
    src.getContext("2d").drawImage(full, x0, y0, w, h, 0, 0, w, h);
    const tw = Math.round(w * k), th = Math.round(h * k);
    while (src.width / 2 >= tw) {
      const half = document.createElement("canvas");
      half.width = Math.round(src.width / 2); half.height = Math.round(src.height / 2);
      const hx = half.getContext("2d");
      hx.imageSmoothingQuality = "high";
      hx.drawImage(src, 0, 0, half.width, half.height);
      src = half;
    }
    const out = document.createElement("canvas");
    out.width = tw; out.height = th;
    const ox = out.getContext("2d");
    ox.imageSmoothingQuality = "high";
    ox.drawImage(src, 0, 0, tw, th);
    done(out.toDataURL("image/webp", 0.88));
  }))), LONG);
  await page.close();
  if (!url) { console.error(`${s.slug}: nothing was drawn`); process.exitCode = 1; continue; }
  const file = path.join(outDir, `${s.slug}.webp`);
  fs.writeFileSync(file, Buffer.from(url.split(",")[1], "base64"));
  console.log(`${path.relative(root, file)}  ${(fs.statSync(file).size / 1024).toFixed(0)} KB`);
}
await browser.close();
