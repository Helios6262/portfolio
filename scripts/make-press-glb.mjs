// Builds public/models/press-25mm.glb, the assembled laminating press, from the mesh export of the
// Creo assembly PRENSA_UTILLAJE_ASM (model.json: plates, floor, outer plates, U beams, hole positions).
// Bolts, washers and nuts are generated here (ISO 4762 M8, ISO 7092/7089 washers, ISO 4032 nut).
// Usage: node scripts/make-press-glb.mjs <path/to/model.json>
import fs from "node:fs";
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// GLTFExporter uses FileReader, which Node does not have.
globalThis.FileReader = class {
  readAsArrayBuffer(b) { b.arrayBuffer().then((r) => { this.result = r; this.onloadend?.(); }); }
  readAsDataURL(b) { b.arrayBuffer().then((r) => { this.result = "data:application/octet-stream;base64," + Buffer.from(r).toString("base64"); this.onloadend?.(); }); }
};

const M = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
// Each part is its own node. userData (saved as glTF extras) drives the Open / Close button in Model3D:
// in the open state the part sits dy mm away from its place, and on closing it travels home between t0 and t1 s.
const nodes = []; // { name, geos: { material: [geometry] }, dy, t0, t1 }
const add = (name, geos, dy, t0, t1) => nodes.push({ name, geos, dy, t0, t1 });

const kind = { UTILLAJE_PRENSA_25MM: "al", TSAC_FLOOR: "kev", PLANCHAS_XTERNAS_ALUMINIO: "al", VIGAS_U_ACERO: "steel" };
const meshGeo = {};
for (const k in M.meshes) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(Float32Array.from(M.meshes[k].v, (v) => v / 10), 3));
  g.setIndex(new THREE.BufferAttribute(Uint32Array.from(M.meshes[k].f), 1));
  g.computeVertexNormals(); // smooth, as in the original viewer
  meshGeo[k] = g;
}
// Order of closing, as in the artifact: bottom plate, floor, top plate, outer plates, U beams, bolts, nuts.
const plan = { 2: [0, 0, 0], 1: [90, 0, 0.7], 0: [180, 0.5, 1.3], 3: [260, 1.2, 1.8], 4: [260, 1.35, 1.95], 5: [260, 1.5, 2.1], 7: [330, 2.0, 2.6], 6: [330, 2.15, 2.75], 8: [330, 2.3, 2.9] };
for (const I of M.inst) {
  const [dy, t0, t1] = plan[I.idx];
  add(`${I.mesh}_${I.idx}`, { [kind[I.mesh]]: [meshGeo[I.mesh].clone().translate(...I.t)] }, dy, t0, t1);
}

const hexShape = (ac, hole) => {
  const s = new THREE.Shape();
  for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; const p = [ac / 2 * Math.cos(a), ac / 2 * Math.sin(a)]; i ? s.lineTo(...p) : s.moveTo(...p); }
  s.closePath();
  if (hole) { const h = new THREE.Path(); h.absarc(0, 0, hole, 0, Math.PI * 2, true); s.holes.push(h); }
  return s;
};
const ring = (r, af) => {
  const s = new THREE.Shape(); s.absarc(0, 0, r, 0, Math.PI * 2, false);
  const h = new THREE.Path(); const ac = af / Math.cos(Math.PI / 6) / 2;
  for (let i = 0; i <= 6; i++) { const a = i * Math.PI / 3; const p = [ac * Math.cos(a), ac * Math.sin(a)]; i ? h.lineTo(...p) : h.moveTo(...p); }
  s.holes.push(h); return s;
};
const prism = (shape, depth) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.35, bevelSize: 0.35, bevelSegments: 1, curveSegments: 20 }).rotateX(-Math.PI / 2).translate(0, 0.35, 0);
const lathe = (ri, ro, h) => new THREE.LatheGeometry([new THREE.Vector2(ri, 0), new THREE.Vector2(ro, 0), new THREE.Vector2(ro, h), new THREE.Vector2(ri, h), new THREE.Vector2(ri, 0)], 40);
const clean = (g) => { for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal") g.deleteAttribute(k); if (!g.normal && !g.attributes.normal) g.computeVertexNormals(); return g.index ? g : mergeVertices(g); };

const nut = clean(prism(hexShape(14.38, 4), 6.1));
const washerHead = clean(lathe(4.2, 7.5, 1.6));
const washerNut = clean(lathe(4.2, 8, 1.6));
const headLow = clean(new THREE.CylinderGeometry(6.5, 6.5, 4, 40).translate(0, 2, 0));
const headTop = clean(prism(ring(6.5, 6), 3.3).translate(0, 4, 0));
const socket = clean(new THREE.CylinderGeometry(3.46, 3.46, 0.6, 6).translate(0, 4.0, 0)); // dark hex socket
const shank = (L) => clean(new THREE.CylinderGeometry(4, 4, L, 28).translate(0, -L / 2, 0));

const yBot = -30.44;
// Tighten from the centre out to the ends, alternating sides (as in the artifact).
const holes = M.holes.map(([x, z]) => ({ x, z })).sort((a, b) => (Math.abs(a.x) - Math.abs(b.x)) || (Math.abs(a.z) - Math.abs(b.z)) || (a.x * a.z - b.x * b.z));
holes.forEach(({ x, z }, i) => {
  const beam = Math.abs(Math.abs(z) - 180) < 1 && [-197.5, 0, 197.5].some((b) => Math.abs(b - x) < 1);
  const top = (beam ? 30 : 25) + 1.6, L = beam ? 75 : 70;
  const bolt = [washerHead.clone().translate(0, -1.6, 0), headLow, headTop, shank(L)].map((g) => g.clone().translate(x, top, z));
  add(`bolt_${i}`, { zinc: bolt, dark: [socket.clone().translate(x, top, z)] }, 420, 3.1 + i * 0.05, 3.6 + i * 0.05);
  // nut side: washer then nut, coming up from below the bottom plate
  const m = new THREE.Matrix4().makeRotationX(Math.PI).setPosition(x, yBot, z);
  add(`nut_${i}`, { zinc: [washerNut.clone().applyMatrix4(m), nut.clone().translate(0, 1.6, 0).applyMatrix4(m)] }, -110, 4.6 + i * 0.05, 5.1 + i * 0.05);
});

const mats = {
  al: new THREE.MeshStandardMaterial({ name: "aluminium", color: 0xc9ced3, metalness: 0.85, roughness: 0.36 }),
  kev: new THREE.MeshStandardMaterial({ name: "aramid", color: 0xd9b52c, metalness: 0, roughness: 0.55 }),
  steel: new THREE.MeshStandardMaterial({ name: "steel", color: 0x7f878f, metalness: 0.85, roughness: 0.48 }),
  zinc: new THREE.MeshStandardMaterial({ name: "zinc", color: 0xc3ccd6, metalness: 0.95, roughness: 0.28 }),
  dark: new THREE.MeshStandardMaterial({ name: "socket", color: 0x1c2024, metalness: 0.5, roughness: 0.7 }),
};

const root = new THREE.Group();
root.scale.setScalar(0.001); // mm to metres
for (const n of nodes) {
  const g = new THREE.Group();
  g.name = n.name;
  if (n.dy) g.userData = { dy: n.dy, t0: n.t0, t1: n.t1 };
  for (const k in n.geos) g.add(new THREE.Mesh(mergeGeometries(n.geos[k].map(clean), false), mats[k]));
  root.add(g);
}
const scene = new THREE.Scene(); scene.add(root);
const glb = await new GLTFExporter().parseAsync(scene, { binary: true });
fs.writeFileSync("public/models/press-25mm.glb", Buffer.from(glb));
console.log("wrote public/models/press-25mm.glb", (glb.byteLength / 1024).toFixed(0), "KB");
