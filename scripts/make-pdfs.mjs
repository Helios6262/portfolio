// Optional: makes one technical PDF per project into public/pdf/, from the same content as the site.
// The site does not link to these at the moment (Helios preferred everything on the page, Dec 2026).
// Run `npm run pdfs` after changing content/projects.ts, then commit the PDFs.
// Needs Playwright with Chromium on the machine that runs it (the site itself does not).
// Anything still in [brackets] is left out of the PDFs.
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { collections } from "../content/projects.ts";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "public", "pdf");
const SITE = "www.heliosestevez.com";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// Drop unconfirmed [bracket] notes; return "" when nothing confirmed is left.
const clean = (s) => (s ? String(s).replace(/\[[^\]]*\]/g, "").replace(/\s{2,}/g, " ").trim() : "");
const file = (p) => pathToFileURL(path.join(root, "public", p)).href;
const font = (pkg, name) => pathToFileURL(path.join(root, "node_modules/@fontsource", pkg, "files", name)).href;

const css = `
@font-face{font-family:Jost;font-weight:400;src:url(${font("jost", "jost-latin-400-normal.woff2")})}
@font-face{font-family:Jost;font-weight:500;src:url(${font("jost", "jost-latin-500-normal.woff2")})}
@font-face{font-family:Plex;font-weight:400;src:url(${font("ibm-plex-sans", "ibm-plex-sans-latin-400-normal.woff2")})}
@font-face{font-family:Plex;font-weight:500;src:url(${font("ibm-plex-sans", "ibm-plex-sans-latin-500-normal.woff2")})}
@font-face{font-family:Mono;font-weight:400;src:url(${font("ibm-plex-mono", "ibm-plex-mono-latin-400-normal.woff2")})}
@page{size:A4; margin:16mm 16mm 18mm}
*{box-sizing:border-box}
body{margin:0; font:10pt/1.5 Plex,sans-serif; color:#13222e}
.top{display:flex; justify-content:space-between; border-bottom:1px solid #13222e; padding-bottom:6px; margin-bottom:18px}
.lab,.top,th,dt{font:400 7.5pt/1.4 Mono,monospace; letter-spacing:.08em; text-transform:uppercase; color:#566772}
h1{font:400 26pt/1.1 Jost,sans-serif; margin:4px 0 8px}
.lead{font:400 12.5pt/1.4 Jost,sans-serif; margin:0 0 16px; max-width:150mm}
h2{font:500 12pt/1.2 Jost,sans-serif; margin:0 0 8px; padding-top:8px; border-top:1px solid #13222e; break-after:avoid}
section{margin-top:18px; break-inside:avoid}
section.flow{break-inside:auto}
p{margin:0 0 6px}
.head{display:grid; grid-template-columns:1fr 62mm; gap:8mm; align-items:start}
.head img{width:100%; max-height:80mm; object-fit:contain; border:1px solid #aebccb}
dl{margin:0} dl div{border-top:1px solid #aebccb; padding:5px 0} dl div:last-child{border-bottom:1px solid #aebccb}
dd{margin:0; font-size:9.5pt}
.three{display:grid; grid-template-columns:repeat(3,1fr); gap:6mm}
.three h3{font:500 10.5pt/1.2 Jost,sans-serif; margin:0 0 4px}
.nums{display:grid; grid-template-columns:repeat(3,1fr); gap:6mm}
.nums b{display:block; font:400 16pt/1.1 Mono,monospace; border-top:1px solid #13222e; padding-top:6px}
.chain{display:flex; gap:5mm}
.chain div{flex:1; border:1px solid #13222e; padding:6px; font-size:8.5pt; line-height:1.4; position:relative}
.chain div + div::before{content:"→"; position:absolute; left:-4.4mm; top:5px; font-family:Mono}
.chain b{display:block; font:400 7.5pt/1.3 Mono,monospace; letter-spacing:.06em; text-transform:uppercase; margin-bottom:4px}
table{width:100%; border-collapse:collapse}
th,td{border:1px solid #aebccb; padding:5px 7px; text-align:left; vertical-align:top}
td{font-size:9pt; line-height:1.45}
tr{break-inside:avoid}
.two{display:grid; grid-template-columns:1fr 1fr; gap:8mm}
ul{margin:4px 0 0; padding-left:1.1em}
.step{display:grid; grid-template-columns:8mm 1fr 42mm; gap:5mm; padding:8px 0; border-top:1px solid #aebccb; break-inside:avoid}
.step .n{font:400 12pt/1 Mono,monospace; color:#566772}
.step h3{font:500 10.5pt/1.2 Jost,sans-serif; margin:0 0 3px}
.step img{width:100%; max-height:42mm; object-fit:contain; background:#13222e}
.pics{display:grid; grid-template-columns:repeat(3,1fr); gap:5mm}
.pics img{width:100%; aspect-ratio:4/3; object-fit:cover; border:1px solid #aebccb}
.ev td:not(:first-child):not(:last-child){white-space:nowrap; font-family:Mono,monospace; font-size:8.5pt}
.ev th:last-child{width:45%}
.head.noimg{grid-template-columns:1fr}
.head.noimg dl{display:grid; grid-template-columns:repeat(4,1fr); gap:0 6mm}
.head.noimg dl div{border-bottom:1px solid #aebccb}
.sheetfig{margin:0; break-inside:avoid}
.sheetfig img{display:block; width:100%; max-height:215mm; object-fit:contain; object-position:left top; border:1px solid #aebccb}
.note{color:#566772; font-size:8.5pt; margin-top:6px}
`;

function page(c, p) {
  const goal = clean(p.goal), did = clean(p.did), result = clean(p.result);
  const story = [["Goal", goal], ["What I did", did], ["Result", result]].filter(([, t]) => t);
  const metrics = p.metrics ?? [];
  const mine = (p.mine ?? []).map(clean).filter(Boolean);
  const team = (p.team ?? []).map(clean).filter(Boolean);
  const steps = p.chapters ?? [];
  const hasVideo = steps.some((s) => s.video);
  const meta = [[c.groupLabel, clean(p.group)], ["Role", clean(p.role)], ["When", clean(p.when)], ["Tools and skills", p.tags.join(", ")]].filter(([, v]) => v);
  const sec = (title, html, flow = false) => `<section${flow ? ' class="flow"' : ""}><h2>${title}</h2>${html}</section>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(p.title)} · Helios Estevez Orozco</title><style>${css}</style></head><body>
<div class="top"><span>Helios Estevez Orozco · Technical sheet</span><span>${SITE}</span></div>
<span class="lab">${esc(c.title)}</span>
<h1>${esc(p.title)}</h1>
<p class="lead">${esc(clean(p.summary))}</p>
<div class="head${p.image ? "" : " noimg"}">
  ${p.image ? `<img src="${file(p.image)}" alt="">` : ""}
  <dl>${meta.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
</div>
${story.length ? sec("Summary", `<div class="three">${story.map(([h, t]) => `<div><h3>${h}</h3><p>${esc(t)}</p></div>`).join("")}</div>`) : ""}
${metrics.length ? sec("Key numbers", `<div class="nums">${metrics.map((m) => `<div><b>${esc(m.value)}</b><span class="lab">${esc(m.label)}</span></div>`).join("")}</div>`) : ""}
${p.chain?.length ? sec("How it works", `<div class="chain">${p.chain.map((s) => `<div><b>${esc(s.label)}</b>${esc(s.note)}</div>`).join("")}</div>`) : ""}
${p.sheets?.length ? sec("Hand calculations", p.sheets.map((m) => `<figure class="sheetfig"><img src="${file(m.src)}" alt="">${m.caption ? `<figcaption class="note">${esc(m.caption)}</figcaption>` : ""}</figure>`).join("")) : ""}
${p.decisions?.length ? sec("Key decisions", `<table><thead><tr><th>Problem</th><th>What we chose</th><th>Why</th></tr></thead><tbody>${p.decisions.map((d) => `<tr><td><b>${esc(d.problem)}</b></td><td>${esc(d.choice)}</td><td>${esc(d.why)}</td></tr>`).join("")}</tbody></table>`) : ""}
${p.evidence ? sec("Evidence", `<table class="ev"><thead><tr>${p.evidence.columns.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${p.evidence.rows.map((r) => `<tr>${r.map((x) => `<td>${esc(x)}</td>`).join("")}</tr>`).join("")}</tbody></table>${p.evidence.note ? `<p class="note">${esc(p.evidence.note)}</p>` : ""}`) : ""}
${mine.length || team.length ? sec("Who did what", `<div class="two"><div><span class="lab">My part</span><ul>${mine.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div><div><span class="lab">With the team</span><ul>${team.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div></div>`) : ""}
${clean(p.learned) ? sec("What I learned", `<p>${esc(clean(p.learned))}</p>`) : ""}
${steps.length ? sec("Build log", steps.map((s, i) => `<div class="step"><span class="n">${String(i + 1).padStart(2, "0")}</span><div><h3>${esc(s.title)}</h3><p>${esc(clean(s.text))}</p></div>${s.poster || s.image ? `<img src="${file(s.poster ?? s.image)}" alt="">` : "<span></span>"}</div>`).join("") + (hasVideo ? `<p class="note">The pictures are stills. The clips play on ${SITE}/projects/${c.slug}/${p.slug}/</p>` : ""), true) : ""}
${p.gallery.length ? sec("Pictures", `<div class="pics">${p.gallery.map((g) => `<img src="${file(g)}" alt="">`).join("")}</div>`) : ""}
</body></html>`;
}

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
const tmp = path.join(root, ".pdf-tmp.html");
const browser = await chromium.launch();
const tab = await browser.newPage();
let made = 0;
for (const c of collections) {
  for (const p of c.projects) {
    // A PDF needs confirmed content beyond what the page already shows.
    const extra = [p.goal, p.result].map(clean).filter(Boolean).length + (p.chain?.length ?? 0) + (p.chapters?.length ?? 0);
    if (!clean(p.did) || extra === 0) { console.log(`skip  ${c.slug}/${p.slug} (not enough confirmed content)`); continue; }
    fs.writeFileSync(tmp, page(c, p));
    await tab.goto(pathToFileURL(tmp).href, { waitUntil: "load" });
    await tab.evaluate(() => document.fonts.ready);
    await tab.pdf({
      path: path.join(outDir, `${c.slug}-${p.slug}.pdf`), format: "A4", printBackground: true, displayHeaderFooter: true,
      headerTemplate: "<span></span>",
      footerTemplate: `<div style="width:100%;padding:0 16mm;font:7px monospace;color:#566772;display:flex;justify-content:space-between"><span>${esc(p.title)}</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`,
    });
    made++; console.log(`made  ${c.slug}-${p.slug}.pdf`);
  }
}
fs.rmSync(tmp, { force: true });
await browser.close();
console.log(`${made} PDFs in public/pdf/`);
