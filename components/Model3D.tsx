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
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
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
      controls.addEventListener("start", () => (controls.autoRotate = false));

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
      const bounds = new THREE.Box3().setFromObject(model);
      const size = bounds.getSize(new THREE.Vector3());
      model.position.sub(bounds.getCenter(new THREE.Vector3()));
      scene.add(model);
      const span = Math.max(size.x, size.y, size.z);
      camera.position.set(-span * 0.3 * distance, span * 0.75 * distance, span * 1.15 * distance);
      controls.minDistance = span * 0.25;
      controls.maxDistance = span * 2.5 * distance;
      controls.update();

      const resize = () => {
        const w = el.clientWidth, h = el.clientHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(el);
      let raf = 0;
      const loop = () => { controls.update(); renderer.render(scene, camera); raf = requestAnimationFrame(loop); };
      loop();
      setReady(true);
      stop = () => { cancelAnimationFrame(raf); ro.disconnect(); controls.dispose(); renderer.dispose(); canvas.remove(); };
    };
    const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { io.disconnect(); start(); } }, { rootMargin: "200px" });
    io.observe(el);
    return () => { io.disconnect(); stop(); };
  }, [src, board, distance]);

  return (
    <div className="model3d" ref={box} role="img" aria-label={alt}>
      {!ready && poster && <img className="model3d-poster" src={poster} alt="" />}
      <span className="model3d-hint label">{ready ? (typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches ? "Drag to rotate · pinch to zoom" : "Drag to rotate · scroll to zoom") : "Loading 3D model…"}</span>
    </div>
  );
}
