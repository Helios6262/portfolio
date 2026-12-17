"use client";
// Interactive 3D model. three.js loads only when the slot scrolls into view, so the rest of the page stays light.
// On the page: drag to turn it (on a phone the page keeps scrolling, and a tap opens it full screen).
// Full screen: drag to turn, scroll / pinch / + and − to zoom towards what you point at, two fingers or right-drag to move it,
// double click or double tap to zoom in there, ↺ to go back to the start; Esc or ✕ to leave.
import { useEffect, useRef, useState } from "react";
import { isScrolling } from "@/lib/scrolling";

const NOTE_STAYS = 4600; // ms the quiet full-screen line stays before it fades out again

// Optional textured board: KiCad's own GLB board surface tessellates with holes, so the board is rebuilt
// from its outline and wrapped in top and bottom renders from KiCad; the GLB then only carries the parts.
export type Board3D = { outline: string; top: string; bottom: string; thickness: number; edge?: string }; // edge: colour of the board's sides

// distance: camera distance as a multiple of the default framing (above 1 shows the model smaller, for long flat parts).
// active: false pauses drawing (a slideshow keeps hidden slides asleep). autoplay: a model with moving parts opens and
// closes on its own, over and over, until someone presses Open / Close or picks it up.
// note: a quiet line for full screen. It fades in once, noteAfter ms after the visitor stepped in, stays a few seconds
// and leaves; nothing else happens, and the model stays open for as long as they like. onFull: told when full screen
// opens and closes (the front-page slideshow waits meanwhile).
export function Model3D({ src, poster, alt, board, distance = 1, active = true, autoplay = false, note, noteAfter = 8000, onFull }: { src: string; poster?: string | null; alt: string; board?: Board3D | null; distance?: number; active?: boolean; autoplay?: boolean; note?: React.ReactNode; noteAfter?: number; onFull?: (full: boolean) => void }) {
  const activeRef = useRef(active);
  activeRef.current = active;
  const autoRef = useRef(autoplay);
  autoRef.current = autoplay;
  const onFullRef = useRef(onFull);
  onFullRef.current = onFull;
  const box = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  // Open / Close animation, only when the GLB has parts carrying { dy, t0, t1 } in their extras.
  const [anim, setAnim] = useState(false);
  const [open, setOpen] = useState(false);
  const toggle = useRef<(open: boolean) => void>(() => {});
  const [full, setFull] = useState(false);
  const [coarse, setCoarse] = useState(false);
  const [moved, setMoved] = useState(false); // turned or zoomed away from the start: shows ↺
  const api = useRef<{ zoom: (f: number) => void; reset: () => void; mode: (full: boolean, first?: boolean) => void }>({ zoom: () => {}, reset: () => {}, mode: () => {} });
  const fullRef = useRef(false);
  const movedRef = useRef(false);
  movedRef.current = moved;
  fullRef.current = full;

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
      // Phones draw the small page view at a lower resolution (and full screen sharper); see quality() below.
      const touchDev = window.matchMedia("(pointer: coarse)").matches;
      const quality = (isFull: boolean) => renderer.setPixelRatio(Math.min(window.devicePixelRatio, isFull ? 2 : touchDev ? 1.25 : 1.5));
      quality(fullRef.current);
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

      const camera = new THREE.PerspectiveCamera(30, 1, 0.001, 100); // near/far are set from the model size below (depth precision)
      const controls = new OrbitControls(camera, canvas);
      controls.enableDamping = true;
      controls.enablePan = false;
      // Zoom is our own (see zoomGoal below): OrbitControls' wheel steps are jumpy and zoom-to-cursor makes the pivot wander.
      controls.enableZoom = false;
      controls.autoRotate = true;
      controls.autoRotateSpeed = 0.8;
      // After you let go, it waits a moment and then eases back into turning on its own.
      let idleSince = -1, spin = 1;
      controls.addEventListener("start", () => { controls.autoRotate = false; idleSince = -1; intro = 1; setMoved(true); });
      controls.addEventListener("end", () => { idleSince = fullRef.current ? -1 : performance.now(); spin = 0; });
      // Smooth zoom: wheel, pinch, + / − and double clicks only move a goal; every frame the camera glides a share of the
      // way there (and, for a double click, the point it turns around glides to what you clicked).
      let zoomGoal: number | null = null;
      let aimGoal: InstanceType<typeof THREE.Vector3> | null = null;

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
        // Only the sides of the extrusion are drawn (group 0 is its caps): the textured faces are the board's top and bottom,
        // so nothing sits a hair above another surface and fights it for depth (that was the flicker on the tabs).
        group.add(new THREE.Mesh(body, [new THREE.MeshBasicMaterial({ visible: false }), new THREE.MeshStandardMaterial({ color: board.edge ?? "#1c3d2a", roughness: 0.7 })]));
        const topMesh = new THREE.Mesh(top, new THREE.MeshStandardMaterial({ map: texTop, roughness: 0.55 }));
        topMesh.position.z = t;
        const botMesh = new THREE.Mesh(bot, new THREE.MeshStandardMaterial({ map: texBot, roughness: 0.55, side: THREE.BackSide }));
        botMesh.position.z = 0;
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
      let manual = false; // someone pressed Open / Close: autoplay stops
      toggle.current = (o) => { manual = true; dir = o ? -1 : 1; last = performance.now(); };
      // While it opens, the camera backs off and looks a little higher, so the lifted parts stay in frame.
      let frame = (_k0: number, _k1: number) => {};
      const step = (now: number) => {
        if (!dir) return;
        const k0 = Math.min(1, 2 * (1 - t / T));
        // opening runs twice as fast as closing
        t += Math.min(0.05, Math.max(0, now - last) / 1000) * dir * (dir < 0 ? 2 : 1);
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
      camera.near = span * 0.02; camera.far = span * 40; camera.updateProjectionMatrix();
      // The framing was tuned on a 16:10 box; a narrower box (portrait slot, phone held upright) steps back so it all fits.
      const fitFor = (aspect: number) => distance * Math.max(1, 1.6 / Math.max(0.3, aspect));
      const dd = fitFor(el.clientWidth / Math.max(1, el.clientHeight));
      const startAt = (d: number) => new THREE.Vector3(-span * 0.3 * d, span * 0.75 * d, span * 1.15 * d);
      camera.position.copy(startAt(dd));
      controls.minDistance = span * 0.15;
      controls.maxDistance = span * 2.5 * dd;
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

      const home = { pos: finalPos.clone(), target: controls.target.clone() };
      let back: { t0: number; p0: InstanceType<typeof THREE.Vector3>; q0: InstanceType<typeof THREE.Vector3> } | null = null;
      const dist = () => camera.position.distanceTo(controls.target);
      const clampD = (d: number) => Math.min(controls.maxDistance, Math.max(controls.minDistance, d));
      const zoomTo = (to: number, aim?: InstanceType<typeof THREE.Vector3>) => {
        intro = 1; back = null; controls.autoRotate = false; idleSince = fullRef.current ? -1 : performance.now(); spin = 0;
        zoomGoal = clampD(to);
        if (aim) aimGoal = aim;
        setMoved(true);
      };
      const dollyStep = (now: number, dt: number) => {
        if (back) {
          const k = Math.min(1, (now - back.t0) / 700), e = 1 - Math.pow(1 - k, 3);
          camera.position.lerpVectors(back.p0, home.pos, e);
          controls.target.lerpVectors(back.q0, home.target, e);
          if (k >= 1) back = null;
          return;
        }
        if (zoomGoal === null && !aimGoal) return;
        const a = 1 - Math.exp(-dt * 9); // glide: about 90 % of the way in a quarter of a second, whatever the frame rate
        const off = camera.position.clone().sub(controls.target);
        if (aimGoal) { controls.target.lerp(aimGoal, a); if (controls.target.distanceTo(aimGoal) < span * 1e-4) aimGoal = null; }
        let d = off.length();
        if (zoomGoal !== null) { d += (zoomGoal - d) * a; if (Math.abs(zoomGoal - d) < span * 1e-4) { d = zoomGoal; zoomGoal = null; } }
        camera.position.copy(controls.target).addScaledVector(off.normalize(), d);
      };
      // Wheel and pinch (full screen, or the page on a computer only while the pointer is held): both feed the same goal.
      canvas.addEventListener("wheel", (e) => {
        if (!fullRef.current) return; // on the page a plain wheel keeps scrolling the page
        e.preventDefault();
        const px = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * 400 : e.deltaY;
        zoomTo((zoomGoal ?? dist()) * Math.exp(Math.max(-60, Math.min(60, px)) * 0.0022));
      }, { passive: false });
      const touches = new Map<number, { x: number; y: number }>();
      let pinch: { sep: number; d: number } | null = null;
      // The current touch gesture, so a double tap is only ever two quick single-finger taps (not lifting two fingers after a pinch).
      let gesture = { multi: false, x: 0, y: 0, t: 0 };
      const sep = () => { const [p, q] = [...touches.values()]; return Math.hypot(p.x - q.x, p.y - q.y); };
      canvas.addEventListener("pointerdown", (e) => {
        if (e.pointerType !== "touch") return;
        touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (touches.size === 1) gesture = { multi: false, x: e.clientX, y: e.clientY, t: performance.now() };
        else gesture.multi = true;
        if (touches.size === 2 && fullRef.current) pinch = { sep: sep(), d: zoomGoal ?? dist() };
      });
      canvas.addEventListener("pointermove", (e) => {
        if (!touches.has(e.pointerId)) return;
        touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pinch && touches.size === 2) { const s2 = sep(); if (s2 > 10) zoomTo(pinch.d * (pinch.sep / s2)); }
      });
      const lift = (e: PointerEvent) => { touches.delete(e.pointerId); if (touches.size < 2) pinch = null; };
      canvas.addEventListener("pointerup", lift);
      canvas.addEventListener("pointercancel", lift);
      api.current.zoom = (f) => zoomTo((zoomGoal ?? dist()) / f);
      api.current.reset = () => { zoomGoal = null; aimGoal = null; intro = 1; back = { t0: performance.now(), p0: camera.position.clone(), q0: controls.target.clone() }; controls.autoRotate = false; idleSince = performance.now(); setMoved(false); };
      // Page vs full screen: on a phone the page view does not take touches, so the page scrolls past it.
      const touch = window.matchMedia("(pointer: coarse)").matches;
      // Full screen frames the whole model in the window whatever its shape: the bounding sphere fits the narrower field of view.
      const radius = size.length() / 2;
      const fullFit = (aspect: number) => {
        const v = THREE.MathUtils.degToRad(camera.fov), hz = 2 * Math.atan(Math.tan(v / 2) * aspect);
        return (radius / Math.sin(Math.min(v, hz) / 2)) * 0.92;
      };
      const homeFor = (w: number, h: number) => {
        const dir = startAt(1).normalize();
        return fullRef.current ? dir.multiplyScalar(fullFit(w / h)).add(home.target) : startAt(fitFor(w / h)).add(home.target);
      };
      let reframe = () => {};
      api.current.mode = (isFull, first = false) => {
        controls.enabled = isFull || !touch;
        controls.enablePan = isFull;
        canvas.style.touchAction = isFull ? "none" : touch ? "pan-y" : "pan-y pinch-zoom";
        quality(isFull);
        if (isFull) { controls.autoRotate = false; idleSince = -1; } else { idleSince = performance.now(); }
        // Opening or leaving full screen always starts from the whole model, once the new size is laid out.
        if (!first) requestAnimationFrame(() => requestAnimationFrame(() => reframe()));
      };
      api.current.mode(fullRef.current, true);
      // Double click (or double tap in full screen): zoom in on the spot under the pointer.
      const ray = new THREE.Raycaster();
      let lastTap = 0;
      const zoomAt = (cx: number, cy: number) => {
        const r = canvas.getBoundingClientRect();
        ray.setFromCamera(new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1), camera);
        const hit = ray.intersectObject(model, true)[0];
        zoomTo(dist() / 2.2, hit ? hit.point.clone() : undefined);
      };
      canvas.addEventListener("dblclick", (e) => zoomAt(e.clientX, e.clientY));
      canvas.addEventListener("pointerup", (e) => {
        if (e.pointerType === "mouse" || !fullRef.current) return;
        const now = performance.now();
        const tap = !gesture.multi && now - gesture.t < 300 && Math.hypot(e.clientX - gesture.x, e.clientY - gesture.y) < 12;
        if (!tap) { lastTap = 0; return; }
        if (now - lastTap < 320) { zoomAt(e.clientX, e.clientY); lastTap = 0; } else lastTap = now;
      });

      const resize = () => {
        const w = el.clientWidth, h = el.clientHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        // Going full screen (or turning the phone) re-frames the model, unless you have already moved it yourself.
        if (h > 0) {
          home.pos.copy(homeFor(w, h));
          controls.maxDistance = Math.max(controls.maxDistance, home.pos.distanceTo(home.target) * 2.2);
          if (!movedRef.current && intro >= 1 && !dir) { back = { t0: performance.now(), p0: camera.position.clone(), q0: controls.target.clone() }; }
        }
      };
      reframe = () => {
        resize();
        if (dir) return; // the press is opening or closing: leave the camera to it
        intro = 1; zoomGoal = null; aimGoal = null;
        back = { t0: performance.now(), p0: camera.position.clone(), q0: controls.target.clone() };
        setMoved(false);
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(el);
      // Draw only while the viewer is on screen, so scrolling the rest of the page is never shared with it.
      let raf = 0, visible = true;
      // On the page, a phone draws the model 30 times a second, and it keeps turning while the page scrolls, 20 times a
      // second then, so the scroll keeps most of each frame (the turn is slow, so the steps do not show). Full screen
      // runs at full rate.
      let lastDraw = 0, holdUntil = 0, autoOpen = false;
      const loop = (now = performance.now()) => {
        raf = visible ? requestAnimationFrame(loop) : 0;
        if (!activeRef.current && !fullRef.current) { lastDraw = 0; return; }
        if (!fullRef.current && touchDev && now - lastDraw < (isScrolling() ? 45 : 30)) return;
        // Autoplay: open, hold, close, hold, again (only on the page, and only until someone takes over).
        if (moving.length && autoRef.current && !fullRef.current && !manual && !dir && intro >= 1) {
          if (!holdUntil) holdUntil = now + 1400;
          else if (now > holdUntil) { holdUntil = 0; autoOpen = t >= T; dir = autoOpen ? -1 : 1; last = now; setOpen(autoOpen); }
        }
        const dt = lastDraw ? Math.min(0.1, (now - lastDraw) / 1000) : 1 / 60;
        lastDraw = now;
        introStep(now);
        if (idleSince > 0 && now - idleSince > 2500) { controls.autoRotate = true; spin = Math.min(1, spin + 0.012); controls.autoRotateSpeed = 0.8 * spin; }
        step(now); dollyStep(now, dt); controls.update(dt); renderer.render(scene, camera); };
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

  useEffect(() => { setCoarse(window.matchMedia("(pointer: coarse)").matches); }, []);
  // Full screen: a fixed layer over the page (works on every phone), Esc to leave, the page behind stops scrolling.
  useEffect(() => {
    api.current.mode(full);
    if (!full) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFull(false);
      else if (e.key === "+" || e.key === "=") api.current.zoom(1.5);
      else if (e.key === "-") api.current.zoom(1 / 1.5);
      else if (e.key === "0") api.current.reset();
    };
    window.addEventListener("keydown", key);
    document.documentElement.classList.add("dm-locked");
    return () => { window.removeEventListener("keydown", key); document.documentElement.classList.remove("dm-locked"); };
  }, [full]);

  // Tell whoever asked (only on a change, never on mount).
  const wasFull = useRef(false);
  useEffect(() => { if (wasFull.current !== full) { wasFull.current = full; onFullRef.current?.(full); } }, [full]);
  // The quiet line: once per model, a while after full screen opened. Leaving full screen early keeps it for the next time.
  const [noteOn, setNoteOn] = useState(false);
  const noted = useRef(false);
  const hasNote = !!note;
  useEffect(() => {
    if (!full || !hasNote || noted.current) return;
    let leave: ReturnType<typeof setTimeout> | undefined;
    const come = setTimeout(() => { noted.current = true; setNoteOn(true); leave = setTimeout(() => setNoteOn(false), NOTE_STAYS); }, noteAfter);
    return () => { clearTimeout(come); clearTimeout(leave); setNoteOn(false); };
  }, [full, hasNote, noteAfter]);

  const press = () => { const o = !open; setOpen(o); toggle.current(o); };
  // On a phone the page view is a preview: a tap anywhere on it opens full screen.
  const tapOpen = (e: React.MouseEvent) => { if (coarse && !full && !(e.target as HTMLElement).closest("button")) setFull(true); };
  const hint = !ready ? "Loading 3D model…" : full ? (coarse ? "Drag · pinch · double tap" : "Drag to turn · scroll to zoom · right-drag to move") : coarse ? "Tap to explore in 3D" : "Drag to turn it";

  return (
    <div className={`m3d${full ? " full" : ""}`}>
      <div className={ready ? "model3d ready" : "model3d"} ref={box} role={anim ? "group" : "img"} aria-label={alt} onClick={tapOpen}>
        {poster && <img className="model3d-poster" src={poster} alt="" />}
        {anim && <button type="button" className="model3d-play btn" onClick={press} aria-pressed={open}>{open ? "▶ Close" : "▶ Open"}</button>}
        <div className="m3d-top">
          <button type="button" className="m3d-full" onClick={() => setFull((f) => !f)} aria-label={full ? "Leave full screen" : "Open in full screen"}>
            {full ? <>✕<span> Close</span></> : <>⤢<span> Full screen</span></>}
          </button>
        </div>
        {ready && (
          <div className="m3d-zoom">
            {moved && <button type="button" className="m3d-btn" onClick={() => api.current.reset()} aria-label="Back to the start" title="Back to the start">↺</button>}
            <button type="button" className="m3d-btn" onClick={() => api.current.zoom(1.6)} aria-label="Zoom in" title="Zoom in">+</button>
            <button type="button" className="m3d-btn" onClick={() => api.current.zoom(1 / 1.6)} aria-label="Zoom out" title="Zoom out">−</button>
          </div>
        )}
        <span className={`model3d-hint label${ready && coarse && !full ? " tap" : ""}`}>{hint}</span>
        {hasNote && full && <span className={`m3d-note${noteOn ? " lit" : ""}`} aria-hidden="true">{note}</span>}
      </div>
    </div>
  );
}
