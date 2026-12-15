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
const parts = { al: [], kev: [], steel: [], zinc: [] };

const kind = { UTILLAJE_PRENSA_25MM: "al", TSAC_FLOOR: "kev", PLANCHAS_XTERNAS_ALUMINIO: "al", VIGAS_U_ACERO: "steel" };
const meshGeo = {};
for (const k in M.meshes) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(Float32Array.from(M.meshes[k].v, (v) => v / 10), 3));
  g.setIndex(new THREE.BufferAttribute(Uint32Array.from(M.meshes[k].f), 1));
  g.computeVertexNormals(); // smooth, as in the original viewer
  meshGeo[k] = g;
}
for (const I of M.inst) parts[kind[I.mesh]].push(meshGeo[I.mesh].clone().translate(...I.t));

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
const dark = [];
for (const [x, z] of M.holes) {
  const beam = Math.abs(Math.abs(z) - 180) < 1 && [-197.5, 0, 197.5].some((b) => Math.abs(b - x) < 1);
  const top = (beam ? 30 : 25) + 1.6, L = beam ? 75 : 70;
  for (const g of [washerHead.clone().translate(0, -1.6, 0), headLow, headTop, shank(L)]) parts.zinc.push(g.clone().translate(x, top, z));
  dark.push(socket.clone().translate(x, top, z));
  // nut side: washer then nut, hanging below the bottom plate
  const m = new THREE.Matrix4().makeRotationX(Math.PI).setPosition(x, yBot, z);
  parts.zinc.push(washerNut.clone().applyMatrix4(m), nut.clone().translate(0, 1.6, 0).applyMatrix4(m));
}

const mats = {
  al: new THREE.MeshStandardMaterial({ name: "aluminium", color: 0xc9ced3, metalness: 0.85, roughness: 0.36 }),
  kev: new THREE.MeshStandardMaterial({ name: "aramid", color: 0xd9b52c, metalness: 0, roughness: 0.55 }),
  steel: new THREE.MeshStandardMaterial({ name: "steel", color: 0x7f878f, metalness: 0.85, roughness: 0.48 }),
  zinc: new THREE.MeshStandardMaterial({ name: "zinc", color: 0xc3ccd6, metalness: 0.95, roughness: 0.28 }),
  dark: new THREE.MeshStandardMaterial({ name: "socket", color: 0x1c2024, metalness: 0.5, roughness: 0.7 }),
};
parts.dark = dark;

const root = new THREE.Group();
root.scale.setScalar(0.001); // mm to metres
for (const k in parts) {
  const g = mergeGeometries(parts[k].map(clean), false);
  root.add(new THREE.Mesh(g, mats[k]));
}
const scene = new THREE.Scene(); scene.add(root);
const glb = await new GLTFExporter().parseAsync(scene, { binary: true });
fs.writeFileSync("public/models/press-25mm.glb", Buffer.from(glb));
console.log("wrote public/models/press-25mm.glb", (glb.byteLength / 1024).toFixed(0), "KB");
