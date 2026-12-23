/**
 * Finds every triangle the page's walk can ever see, so the rest need not be sent, and which of them show
 * from each stretch of it, so the rest need not be drawn there. Runs in a browser.
 */
import * as THREE from "three";
import { STOPS, STRETCHES, viewAt, type View } from "../src/room/path";

declare global { interface Window { cull(url: string): Promise<{ total: number; kept: string; shown: string[] }> } }
window.cull = async (url) => {
  const file = await (await fetch(url)).arrayBuffer();
  const size = new DataView(file).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 4, size)));
  const n = head.points as number;
  const pos = new Uint16Array(file, 4 + size, n * 4);
  const index = new Uint32Array(file, 4 + size + n * 24, head.corners);
  const tris = index.length / 3;
  const at = new Float32Array(tris * 9);
  const id = new Uint8Array(tris * 9);
  let seen = new Uint32Array(tris);
  const isDoor = new Uint8Array(tris);
  for (let t = 0; t < tris; t++) {
    let inside = true;
    for (let k = 0; k < 3; k++) {
      const v = index[t * 3 + k];
      const p = [0, 1, 2].map((a) => (pos[v * 4 + a] / 65535) * 12 - 6);
      at.set(p, t * 9 + k * 3);
      id.set([(t + 1) & 255, ((t + 1) >> 8) & 255, ((t + 1) >> 16) & 255], t * 9 + k * 3);
      if (Math.abs(p[0] + 1.7) > 1.12 || p[1] > 2.5 || p[2] > -4.25) inside = false;
    }
    if (inside) { isDoor[t] = 1; seen[t] = 99; }
  }
  const [w, h] = [2400, 1700];
  const renderer = new THREE.WebGLRenderer({ antialias: false });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const target = new THREE.WebGLRenderTarget(w, h);
  const mat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    vertexShader: "attribute vec3 id; flat varying vec3 c; void main(){ c = id; gl_Position = projectionMatrix*viewMatrix*vec4(position,1.0); }",
    fragmentShader: "flat varying vec3 c; void main(){ gl_FragColor = vec4(c,1.0); }",
  });
  const mesh = (keep: (t: number) => boolean) => {
    const list = Array.from({ length: tris }, (_, t) => t).filter(keep);
    const g = new THREE.BufferGeometry();
    const [p, c] = [new Float32Array(list.length * 9), new Uint8Array(list.length * 9)];
    list.forEach((t, i) => { p.set(at.subarray(t * 9, t * 9 + 9), i * 9); c.set(id.subarray(t * 9, t * 9 + 9), i * 9); });
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    g.setAttribute("id", new THREE.BufferAttribute(c, 3, true));
    const m = new THREE.Mesh(g, mat);
    m.frustumCulled = false;
    const scene = new THREE.Scene();
    scene.add(m);
    return scene;
  };
  const whole = mesh((t) => !isDoor[t]);
  const camera = new THREE.PerspectiveCamera(100, w / h, 0.05, 40);
  camera.rotation.order = "YXZ";
  const px = new Uint32Array(w * h);
  const bytes = new Uint8Array(px.buffer);
  const v = {} as View;
  const shoot = () => {
    renderer.setRenderTarget(target);
    renderer.clear();
    renderer.render(whole, camera);
    renderer.readRenderTargetPixels(target, 0, 0, w, h, bytes);
    for (let i = 0; i < px.length; i++) { const t = px[i] & 0xffffff; if (t) seen[t - 1]++; }
  };
  let s = 0;
  for (const tall of [false, true]) for (let a = 0; a <= STOPS.length - 1 + 1e-6; a += 0.05) {
    viewAt(a, tall, v);
    const j = s++;
    camera.position.set(v.x + ((j % 3) - 1) * 0.07, v.y + (((j >> 1) % 3) - 1) * 0.04, v.z + (((j + 1) % 3) - 1) * 0.05);
    camera.rotation.set(v.pitch, -v.yaw, 0);
    shoot();
  }
  for (const { lean } of STOPS) if (lean) { camera.position.set(lean.x, lean.y, lean.z); camera.rotation.set(lean.pitch, -lean.yaw, 0); shoot(); }
  const pack = (enough: number) => {
    let bits = "";
    const out = new Uint8Array(Math.ceil(tris / 8));
    for (let t = 0; t < tris; t++) if (isDoor[t] || seen[t] >= enough) out[t >> 3] |= 1 << (t & 7);
    for (const b of out) bits += String.fromCharCode(b);
    return btoa(bits);
  };
  const kept = pack(44);
  // Every corner the head can reach by following the pointer, a little past both ends of the stretch.
  const shown = STRETCHES.map(([from, to]) => {
    seen = new Uint32Array(tris);
    for (const tall of [false, true]) for (let a = Math.max(0, from - 0.06); a <= to + 0.06; a += 0.075) for (const [x, y] of [[0, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      viewAt(a, tall, v);
      camera.position.set(v.x + x * 0.095, v.y + y * 0.037, v.z);
      camera.rotation.set(v.pitch, -v.yaw, 0);
      shoot();
    }
    return pack(12);
  });
  return { total: tris, kept, shown };
};
