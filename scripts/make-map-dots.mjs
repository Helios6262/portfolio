// Draws the dot field of the places map into public/map/dots.svg (run by "prebuild", or `npm run map`).
// Same frame as components/PlacesMap.tsx (lib/map-frame.json), so the pins line up.
import fs from "node:fs";
import path from "node:path";
import { geoNaturalEarth1, geoContains } from "d3-geo";
import { feature } from "topojson-client";
const root = path.dirname(path.dirname(new URL(import.meta.url).pathname));
const f = JSON.parse(fs.readFileSync(path.join(root, "lib/map-frame.json"), "utf8"));
const topo = JSON.parse(fs.readFileSync(path.join(root, "node_modules/world-atlas/land-50m.json"), "utf8"));
const land = feature(topo, topo.objects.land);
const proj = geoNaturalEarth1().fitExtent([[f.pad, f.pad], [f.W - f.pad, f.H - f.pad]], { type: "MultiPoint", coordinates: f.frame });
let d = "";
for (let y = f.STEP / 2; y < f.H; y += f.STEP)
  for (let x = f.STEP / 2; x < f.W; x += f.STEP) {
    const ll = proj.invert([x, y]);
    if (ll && geoContains(land, ll)) d += `M${x} ${y}h0`;
  }
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f.W} ${f.H}" width="${f.W * 3}" height="${f.H * 3}"><path d="${d}" fill="none" stroke="#3b5162" stroke-width="2.2" stroke-linecap="round"/></svg>\n`;
fs.mkdirSync(path.join(root, "public/map"), { recursive: true });
fs.writeFileSync(path.join(root, "public/map/dots.svg"), svg);
console.log(`map dots: ${(svg.length / 1024).toFixed(0)} KB`);
