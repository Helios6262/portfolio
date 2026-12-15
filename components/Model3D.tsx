"use client";
// Interactive 3D model: drag to rotate, scroll or pinch to zoom.
// three.js loads only when the slot scrolls into view, so the rest of the page stays light.
import { useEffect, useRef, useState } from "react";

// Optional textured board: KiCad's own GLB board surface tessellates with holes, so the board is rebuilt
// from its outline and wrapped in top and bottom renders from KiCad; the GLB then only carries the parts.
export type Board3D = { outline: string; top: string; bottom: string; thickness: number };

// distance: camera distance as a multiple of the default framing (above 1 shows the model smaller, for long flat parts).
export function Model3D({ src, poster, alt, board, distance = 1 }: { src: string; poster?: string | null; alt: string; board?: Board3D | null; distance?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  // Open / Close animation, only when the GLB has parts carrying { dy, t0, t1 } in their extras.
  const [anim, setAnim] = useState(false);
  const [open, setOpen] = useState(false);
  const toggle = useRef<(open: boolean) => void>(() => {});

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let stop = () => {};
    let started = false;
    const start = async () => {
      if (started) return;
      started = true;
      const THREE = await import("three");
      const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
      const { OrbitControls } = await import("three/examples/jsm/controls/OrbitControls.js");
      const { RoomEnvironment } = await import("three/examples/jsm/environments/RoomEnvironment.js");

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 0.9;
      const canvas = renderer.domElement;
      el.appendChild(canvas);

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environmentIntensity = 0.8;
      const sun = new THREE.DirectionalLight(0xffffff, 2.6);
      sun.position.set(-1, 2, 1.5);
      scene.add(sun, new THREE.HemisphereLight(0xffffff, 0x223344, 0.4));

      const camera = new THREE.PerspectiveCamera(30, 1, 0.001, 100);
      const controls = new OrbitControls(camera, canvas);
      controls.enableDamping = true;
      controls.enablePan = false;
      controls.autoRotate = true;
      controls.autoRotateSpeed = 0.8;
      // After you let go, it waits a moment and then eases back into turning on its own.
      let idleSince = -1, spin = 1;
      controls.addEventListener("start", () => { controls.autoRotate = false; idleSince = -1; intro = 1; });
      controls.addEventListener("end", () => { idleSince = performance.now(); spin = 0; });

      const gltf = await new GLTFLoader().loadAsync(src);
      const model = gltf.scene;
      if (board) {
        type Loop = { outer: boolean; pts: [number, number][] };
        const data: { loops: Loop[] } = await (await fetch(board.outline)).json();
        const toPts = (l: Loop) => l.pts.map(([x, y]) => new THREE.Vector2(x / 1000, y / 1000));
        const shape = new THREE.Shape(toPts(data.loops.find((l) => l.outer)!));
        shape.holes = data.loops.filter((l) => !l.outer).map((l) => new THREE.Path(toPts(l)));
        const t = board.thickness;
        const body = new THREE.ExtrudeGeometry(shape, { depth: t, bevelEnabled: false, curveSegments: 1 });
        const face = new THREE.ShapeGeometry(shape, 1);
        face.computeBoundingBox();
        const fb = face.boundingBox!;
        const uv = face.attributes.uv, pos = face.attributes.position;
        const uvTop = new Float32Array(uv.count * 2), uvBot = new Float32Array(uv.count * 2);
        for (let i = 0; i < uv.count; i++) {
          const u = (pos.getX(i) - fb.min.x) / (fb.max.x - fb.min.x), v = (pos.getY(i) - fb.min.y) / (fb.max.y - fb.min.y);
          uvTop[i * 2] = u; uvTop[i * 2 + 1] = v; uvBot[i * 2] = 1 - u; uvBot[i * 2 + 1] = v;
        }
        const top = face.clone(); top.setAttribute("uv", new THREE.BufferAttribute(uvTop, 2));
        const bot = face.clone(); bot.setAttribute("uv", new THREE.BufferAttribute(uvBot, 2));
        const tl = new THREE.TextureLoader();
        const [texTop, texBot] = await Promise.all([tl.loadAsync(board.top), tl.loadAsync(board.bottom)]);
        for (const tx of [texTop, texBot]) { tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = renderer.capabilities.getMaxAnisotropy(); }
        const group = new THREE.Group();
        group.add(new THREE.Mesh(body, new THREE.MeshStandardMaterial({ color: "#1c3d2a", roughness: 0.7 })));
        const topMesh = new THREE.Mesh(top, new THREE.MeshStandardMaterial({ map: texTop, roughness: 0.55 }));
        topMesh.position.z = t + 0.00002;
        const botMesh = new THREE.Mesh(bot, new THREE.MeshStandardMaterial({ map: texBot, roughness: 0.55, side: THREE.BackSide }));
        botMesh.position.z = -0.00002;
        group.add(topMesh, botMesh);
        // Board coordinates are Z-up with the board's top at z = t; the GLB is Y-up, so turn it to match.
        group.rotation.x = -Math.PI / 2;
        model.add(group);
      }
      type Moving = { o: InstanceType<typeof THREE.Object3D>; y: number; dy: number; t0: number; t1: number };
      const moving: Moving[] = [];
      model.traverse((o) => { const u = o.userData; if (typeof u.dy === "number") moving.push({ o, y: o.position.y, dy: u.dy, t0: u.t0, t1: u.t1 }); });
      const T = Math.max(0, ...moving.map((m) => m.t1));
      let t = T, dir = 0, last = 0; // t = T is closed (assembled), t = 0 is open
      const ease = (x: number) => { x = Math.min(Math.max(x, 0), 1); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
      const pose = () => { for (const m of moving) m.o.position.y = m.y + (1 - ease((t - m.t0) / (m.t1 - m.t0))) * m.dy; };
      toggle.current = (o) => { dir = o ? -1 : 1; last = performance.now(); };
      // While it opens, the camera backs off and looks a little higher, so the lifted parts stay in frame.
      let frame = (_k0: number, _k1: number) => {};
      const step = (now: number) => {
        if (!dir) return;
        const k0 = Math.min(1, 2 * (1 - t / T));
        // opening runs twice as fast as closing
        t += (Math.max(0, now - last) / 1000) * dir * (dir < 0 ? 2 : 1);
        last = now;
        if ((dir < 0 && t <= 0) || (dir > 0 && t >= T)) { t = Math.min(Math.max(t, 0), T); dir = 0; }
        pose();
        frame(k0, Math.min(1, 2 * (1 - t / T)));
      };

      const bounds = new THREE.Box3().setFromObject(model);
      const size = bounds.getSize(new THREE.Vector3());
      model.position.sub(bounds.getCenter(new THREE.Vector3()));
      scene.add(model);
      const span = Math.max(size.x, size.y, size.z);
      camera.position.set(-span * 0.3 * distance, span * 0.75 * distance, span * 1.15 * distance);
      controls.minDistance = span * 0.25;
      controls.maxDistance = span * 2.5 * distance;
      controls.update();
      // Entrance: the camera glides in from a little further away and a little to the side.
      const finalPos = camera.position.clone();
      const startPos = finalPos.clone().sub(controls.target).multiplyScalar(1.35).applyAxisAngle(new THREE.Vector3(0, 1, 0), -0.5).add(controls.target);
      let intro = 0; // 0..1
      const introStart = performance.now();
      camera.position.copy(startPos);
      const introStep = (now: number) => {
        if (intro >= 1) return;
        intro = Math.min(1, (now - introStart) / 1600);
        const k = 1 - Math.pow(1 - intro, 3);
        camera.position.lerpVectors(startPos, finalPos, k);
      };
      frame = (k0, k1) => {
        const off = camera.position.clone().sub(controls.target).multiplyScalar((1 + 0.6 * k1) / (1 + 0.6 * k0));
        controls.target.y += (k1 - k0) * span * 0.2;
        camera.position.copy(controls.target).add(off);
      };

      const resize = () => {
        const w = el.clientWidth, h = el.clientHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(el);
      // Draw only while the viewer is on screen, so scrolling the rest of the page is never shared with it.
      let raf = 0, visible = true;
      const loop = (now = performance.now()) => {
        introStep(now);
        if (idleSince > 0 && now - idleSince > 2500) { controls.autoRotate = true; spin = Math.min(1, spin + 0.012); controls.autoRotateSpeed = 0.8 * spin; }
        step(now); controls.update(); renderer.render(scene, camera); raf = visible ? requestAnimationFrame(loop) : 0; };
      loop();
      const seen = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
      });
      seen.observe(el);
      setReady(true);
      if (moving.length) setAnim(true);
      stop = () => { visible = false; cancelAnimationFrame(raf); seen.disconnect(); ro.disconnect(); controls.dispose(); renderer.dispose(); canvas.remove(); };
    };
    const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { io.disconnect(); start(); } }, { rootMargin: "200px" });
    io.observe(el);
    return () => { io.disconnect(); stop(); };
  }, [src, board, distance]);

  const press = () => { const o = !open; setOpen(o); toggle.current(o); };

  return (
    <div className={ready ? "model3d ready" : "model3d"} ref={box} role={anim ? "group" : "img"} aria-label={alt}>
      {poster && <img className="model3d-poster" src={poster} alt="" />}
      {anim && <button type="button" className="model3d-play btn" onClick={press} aria-pressed={open}>{open ? "▶ Close" : "▶ Open"}</button>}
      <span className="model3d-hint label">{ready ? (typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches ? "Drag to rotate · pinch to zoom" : "Drag to rotate · scroll to zoom") : "Loading 3D model…"}</span>
    </div>
  );
}
