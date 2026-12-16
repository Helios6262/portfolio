// The 3D globe behind the places map: one WebGL quad whose pixels each look up where they land on a sphere
// (orthographic view, any centre), in a whole-Earth night picture (public/map/deep/globe*.webp). No library.
const VERT = `attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }`;
const FRAG = `precision highp float;
uniform vec2 uC; uniform float uR; uniform vec2 uRot; uniform sampler2D uTex; uniform float uA;
const float PI = 3.14159265;
void main(){
  vec2 p = (gl_FragCoord.xy - uC) / uR;
  float r2 = dot(p, p);
  if (r2 > 1.0) {
    float d = sqrt(r2) - 1.0;
    float g = exp(-d * 16.0) * 0.5;
    gl_FragColor = vec4(vec3(0.33, 0.55, 0.95) * g * uA, g * uA);
    return;
  }
  float z = sqrt(1.0 - r2);
  float c0 = cos(uRot.x), s0 = sin(uRot.x), c1 = cos(uRot.y), s1 = sin(uRot.y);
  float y1 = p.y * c0 + z * s0, z1 = -p.y * s0 + z * c0;
  float x2 = p.x * c1 + z1 * s1, z2 = -p.x * s1 + z1 * c1;
  float lat = asin(clamp(y1, -1.0, 1.0)), lon = atan(x2, z2);
  vec3 col = texture2D(uTex, vec2(lon / (2.0 * PI) + 0.5, 0.5 - lat / PI)).rgb;
  float light = 0.62 + 0.38 * z;
  col = col * light + vec3(0.25, 0.45, 0.9) * pow(1.0 - z, 3.0) * 0.45;
  float edge = smoothstep(1.0, 0.985, sqrt(r2));
  gl_FragColor = vec4(col * uA * edge, uA * edge);
}`;

export class GlobeGL {
  gl: WebGLRenderingContext | null;
  prog: WebGLProgram | null = null;
  tex: WebGLTexture | null = null;
  level = 0; // which picture is in the texture: 0 none, 16, 4, 1 (lower number = sharper)
  u: Record<string, WebGLUniformLocation | null> = {};
  onReady: () => void;

  constructor(canvas: HTMLCanvasElement, onReady: () => void) {
    this.onReady = onReady;
    this.gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
    const gl = this.gl;
    if (!gl) return;
    const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const p = gl.createProgram()!;
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { this.gl = null; return; }
    this.prog = p;
    gl.useProgram(p);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(p, "a");
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    for (const n of ["uC", "uR", "uRot", "uTex", "uA"]) this.u[n] = gl.getUniformLocation(p, n);
    this.tex = gl.createTexture();
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  /** Load the skin: tiny first, then a quarter, then full size, each replacing the last when it arrives. */
  load(base: string, levels = [16, 4, 1]) {
    for (const f of levels) {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => { if (this.level === 0 || f < this.level) this.upload(img, f); };
      img.src = `${base}${f > 1 ? `@${f}` : ""}.webp`;
    }
  }

  private upload(img: HTMLImageElement, f: number) {
    const gl = this.gl;
    if (!gl) return;
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.level = f;
    this.onReady();
  }

  /** Draw the globe: centre (cx, cy) and radius R in CSS pixels, facing lat0/lon0 (degrees), at opacity alpha. */
  draw(W: number, H: number, dpr: number, cx: number, cy: number, R: number, lat0: number, lon0: number, alpha: number) {
    const gl = this.gl;
    if (!gl || !this.prog) return;
    const c = gl.canvas as HTMLCanvasElement;
    if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    gl.viewport(0, 0, c.width, c.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (alpha <= 0.001 || !this.level) return;
    gl.useProgram(this.prog);
    gl.uniform2f(this.u.uC, cx * dpr, (H - cy) * dpr);
    gl.uniform1f(this.u.uR, R * dpr);
    gl.uniform2f(this.u.uRot, (lat0 * Math.PI) / 180, (lon0 * Math.PI) / 180);
    gl.uniform1f(this.u.uA, alpha);
    gl.uniform1i(this.u.uTex, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  clear() {
    const gl = this.gl;
    if (!gl) return;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
  }
}

/** Where a lat/lon lands on that globe: screen x, y (CSS px) and z (> 0 on the near side). */
export function onGlobe(lat: number, lon: number, lat0: number, lon0: number, cx: number, cy: number, R: number) {
  const D = Math.PI / 180;
  const p = lat * D, l = lon * D, p0 = lat0 * D, l0 = lon0 * D;
  const wx = Math.cos(p) * Math.sin(l), wy = Math.sin(p), wz = Math.cos(p) * Math.cos(l);
  const x1 = wx * Math.cos(l0) - wz * Math.sin(l0), z1 = wx * Math.sin(l0) + wz * Math.cos(l0);
  const y = wy * Math.cos(p0) - z1 * Math.sin(p0), z = wy * Math.sin(p0) + z1 * Math.cos(p0);
  return { x: cx + x1 * R, y: cy - y * R, z };
}

/** Points along the great circle between two places (for the axons on the globe). */
export function greatCircle(lat1: number, lon1: number, lat2: number, lon2: number, n: number) {
  const D = Math.PI / 180;
  const v = (la: number, lo: number) => [Math.cos(la * D) * Math.sin(lo * D), Math.sin(la * D), Math.cos(la * D) * Math.cos(lo * D)];
  const a = v(lat1, lon1), b = v(lat2, lon2);
  const dot = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const w = Math.acos(dot), sw = Math.sin(w) || 1;
  const out: [number, number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, k1 = Math.sin((1 - t) * w) / sw, k2 = Math.sin(t * w) / sw;
    const x = k1 * a[0] + k2 * b[0], y = k1 * a[1] + k2 * b[1], z = k1 * a[2] + k2 * b[2];
    // lift the middle of the arc a little off the ground, so it reads as a flight
    const lift = 1 + 0.12 * Math.sin(Math.PI * t) * Math.min(1, w);
    const r = Math.hypot(x, y, z) || 1;
    out.push([Math.asin(y / r) / D, Math.atan2(x, z) / D, lift]);
  }
  return out;
}
