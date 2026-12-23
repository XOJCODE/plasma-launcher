import * as THREE from "three";

/** Towards the sun: low, ahead and a little right of the way out. The room's own light uses it too. */
export const SUN = new THREE.Vector3(0.235, 0.3, -0.924).normalize();

/** The same desert every time. */
function dice(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const smooth = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Middle of the old road, `far` metres out from the doors. */
const road = (far: number) => 1.2 - far * 0.1 - 7 * smooth(18, 95, far);
/** Height of the ground, level by the doors and under the road. */
function ground(x: number, far: number) {
  const off = smooth(3, 11, Math.abs(x - road(far)));
  const swell = Math.sin(x * 0.11 + 1.3) * Math.cos(far * 0.09) * 0.9 + Math.sin(x * 0.31 + far * 0.23) * 0.22 + Math.sin(x * 0.9 - far * 0.7) * 0.05;
  return -0.03 + swell * off * smooth(5, 26, far) - 0.02 * smooth(0, 4, far);
}

/** Red: cracked mud. Green: grit. Repeats without a seam. */
function mud() {
  const [size, cells] = [320, 9];
  const r = dice(7);
  const seeds = Array.from({ length: cells * cells }, () => [r(), r(), r()]);
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const [u, v] = [(x / size) * cells, (y / size) * cells];
    let [a, b, tone] = [9, 9, 0];
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const [cx, cy] = [Math.floor(u) + i, Math.floor(v) + j];
      const s = seeds[((cy + cells) % cells) * cells + ((cx + cells) % cells)];
      const d = Math.hypot(cx + s[0] - u, cy + s[1] - v);
      if (d < a) { b = a; a = d; tone = s[2]; } else if (d < b) b = d;
    }
    const o = (y * size + x) * 4;
    data[o] = 255 * smooth(0.015, 0.1, b - a) * (0.8 + 0.2 * tone);
    data[o + 1] = 90 + r() * 80 + r() * 80;
    data[o + 2] = tone * 255;
    data[o + 3] = 255;
  }
  const t = new THREE.DataTexture(data, size, size);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

/** Sky by direction, shared so that everything far away fades into the sky behind it. */
const AIR = `
uniform vec3 sun; uniform float time;
vec3 sky(vec3 d){
 float up = max(d.y, 0.0);
 vec3 c = mix(vec3(0.93,0.69,0.42), vec3(0.79,0.67,0.49), smoothstep(0.0,0.2,up));
 c = mix(c, vec3(0.44,0.52,0.52), smoothstep(0.12,0.75,up));
 float s = max(dot(d, sun), 0.0);
 c += vec3(1.0,0.72,0.4)*(0.13*pow(s,8.0)+0.38*pow(s,90.0));
 return c; }
vec3 air(vec3 c, vec3 at, float thick){
 vec3 d = at-cameraPosition; float l = length(d);
 return mix(c, sky(normalize(vec3(d.x,abs(d.y)*0.4,d.z))), 1.0-exp(-l*thick)); }
vec3 done(vec3 c){ float over = max(max(c.r,max(c.g,c.b))-0.92, 0.0); return min(c+over*vec3(0.1,0.45,0.75), vec3(1.0)); }`;
const PLACE = `varying vec3 vAt; varying vec3 vN; varying vec3 vC; attribute vec3 tint;
void main(){ vec4 p = modelMatrix*vec4(position,1.0); vAt = p.xyz; vN = normal; vC = tint; gl_Position = projectionMatrix*viewMatrix*p; }`;

/** Collects shapes of many kinds into one mesh. */
class Heap {
  p: number[] = [];
  n: number[] = [];
  c: number[] = [];
  add(g: THREE.BufferGeometry, m: THREE.Matrix4, tint: string | THREE.Color) {
    const flat = (g.index ? g.toNonIndexed() : g).applyMatrix4(m);
    const c = new THREE.Color().setStyle(typeof tint === "string" ? tint : `#${tint.getHexString()}`, THREE.LinearSRGBColorSpace);
    this.p.push(...flat.attributes.position.array);
    this.n.push(...flat.attributes.normal.array);
    for (let i = 0; i < flat.attributes.position.count; i++) this.c.push(c.r, c.g, c.b);
    g.dispose();
    flat.dispose();
  }
  box(size: [number, number, number], at: [number, number, number], tint: string, turn: [number, number, number] = [0, 0, 0]) {
    this.add(new THREE.BoxGeometry(...size), new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...turn)).setPosition(...at), tint);
  }
  /** A round bar from `a` to `b`, open at the ends: nothing out there is near enough to look into. */
  bar(a: THREE.Vector3, b: THREE.Vector3, ra: number, rb: number, tint: string, sides = 6) {
    const d = b.clone().sub(a);
    const g = new THREE.CylinderGeometry(rb, ra, d.length(), sides, 1, true);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    this.add(g, new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1)), tint);
  }
  made() {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute("tint", new THREE.Float32BufferAttribute(this.c, 3));
    return g;
  }
}

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

function joshua(h: Heap, x: number, far: number, tall: number, r: () => number) {
  const grow = (from: THREE.Vector3, dir: THREE.Vector3, long: number, thick: number, left: number) => {
    const to = from.clone().addScaledVector(dir, long);
    h.bar(from, to, thick, thick * 0.82, "#54402c", 7);
    if (left > 0) {
      const forks = r() < 0.45 ? 3 : 2;
      const spin = r() * 6.28;
      for (let i = 0; i < forks; i++) {
        const a = spin + (i / forks) * 6.28 + r() * 0.5;
        grow(to, dir.clone().add(v(Math.cos(a) * 0.75, 0.35, Math.sin(a) * 0.75)).normalize(), long * (0.55 + r() * 0.25), thick * 0.78, left - 1);
      }
      return;
    }
    // A burst of stiff leaves at the end of every branch.
    for (let i = 0; i < 26; i++) {
      const d = v(r() - 0.5, r() * 0.9 - 0.25, r() - 0.5).normalize().addScaledVector(dir, 0.45).normalize();
      h.bar(to, to.clone().addScaledVector(d, tall * (0.09 + r() * 0.05)), tall * 0.006, 0.001, i % 3 ? "#6d6a3e" : "#8b7c4a", 3);
    }
  };
  grow(v(x, ground(x, far) - 0.1, -far), v((r() - 0.5) * 0.2, 1, 0).normalize(), tall * 0.42, tall * 0.045, 2);
}

function scrub(h: Heap, x: number, far: number, size: number, r: () => number) {
  const base = v(x, ground(x, far) - 0.02, -far);
  const tint = r() < 0.5 ? "#7a6038" : "#8d7446";
  for (let i = 0; i < 20; i++) {
    const a = r() * 6.28;
    const mid = base.clone().add(v(Math.cos(a) * size * 0.35, size * (0.3 + r() * 0.35), Math.sin(a) * size * 0.35));
    h.bar(base, mid, size * 0.016, size * 0.01, tint, 3);
    for (let k = 0; k < 2; k++) h.bar(mid, mid.clone().add(v((r() - 0.5) * size * 0.6, size * (0.12 + r() * 0.3), (r() - 0.5) * size * 0.6)), size * 0.009, 0.001, tint, 3);
  }
}

function rock(h: Heap, x: number, far: number, size: number, r: () => number) {
  const g = new THREE.IcosahedronGeometry(size, 1);
  const p = g.attributes.position;
  const seen = new Map<string, number>();
  for (let i = 0; i < p.count; i++) {
    const key = [p.getX(i), p.getY(i), p.getZ(i)].map((n) => n.toFixed(3)).join();
    const k = seen.get(key) ?? 0.72 + r() * 0.5;
    seen.set(key, k);
    p.setXYZ(i, p.getX(i) * k * 1.25, p.getY(i) * k * 0.72, p.getZ(i) * k);
  }
  g.computeVertexNormals();
  h.add(g, new THREE.Matrix4().makeRotationY(r() * 6).setPosition(x, ground(x, far) + size * 0.18, -far), r() < 0.5 ? "#96714a" : "#83603f");
}

function things() {
  const h = new Heap();
  const r = dice(41);
  joshua(h, -5.2, 13, 4.6, r);
  joshua(h, 7.6, 19, 4.2, r);
  joshua(h, -17, 31, 5, r);
  joshua(h, 15, 36, 5, r);
  joshua(h, -1.4, 47, 4.6, r);
  for (const [x, far, s] of [[-1.7, 4.6, 0.6], [1.95, 5.4, 0.5], [-3.6, 7.6, 0.9], [4.4, 8.6, 0.8], [2.9, 13, 0.9], [-6.8, 17, 1], [5.5, 25, 1], [-9, 24, 1.1], [11, 28, 1.1], [-3.2, 20, 0.9]]) scrub(h, x, far, s, r);
  for (const [x, far, s] of [[-2.35, 6, 0.3], [-2.0, 6.5, 0.15], [3.1, 6.8, 0.36], [3.6, 7.3, 0.18], [-7.4, 11, 0.9], [8, 14, 1.2], [6.4, 13.5, 0.5], [-12, 22, 1.7], [14, 27, 2], [-1.35, 3.6, 0.09], [1.2, 3.3, 0.07]]) rock(h, x, far, s, r);
  // Telegraph poles along the road, the last ones nearly gone in the dust.
  let before: THREE.Vector3[] | null = null;
  for (let i = 0; i < 6; i++) {
    const far = 15 + i * 15;
    const x = road(far) - 4.4;
    const y = ground(x, far);
    const lean = [0.05, -0.03, 0.12, 0.02, -0.05, 0.03][i];
    const top = v(x + lean * 6.4, y + 6.4, -far);
    h.bar(v(x, y - 0.2, -far), top, 0.13, 0.09, "#4b3826", 7);
    h.box([2, 0.12, 0.12], [top.x, top.y - 0.45, -far], "#4b3826", [0, 0, -lean * 2]);
    const ends = [-0.9, 0.9].map((s) => v(top.x + s, top.y - 0.36 - s * lean * 2, -far));
    for (const e of ends) h.bar(e, e.clone().add(v(0, 0.14, 0)), 0.04, 0.03, "#8f8a72", 5);
    // One span has come down.
    if (before && i !== 3) ends.forEach((e, k) => {
      let at = before![k];
      for (let s = 1; s <= 7; s++) {
        const to = before![k].clone().lerp(e, s / 7);
        to.y -= Math.sin((s / 7) * Math.PI) * 0.9;
        h.bar(at, to, 0.014, 0.014, "#30261b", 3);
        at = to;
      }
    });
    before = ends;
  }
  // A road sign nobody has straightened.
  const [sx, sf] = [2.35, 9.4];
  const lean = -0.11;
  for (const s of [-0.55, 0.55]) h.bar(v(sx + s, -0.1, -sf), v(sx + s - lean * 2.3, 2.3, -sf), 0.035, 0.035, "#4d4133", 6);
  h.box([1.5, 0.86, 0.035], [sx + 0.2, 1.86, -sf + 0.05], "#4a3b2b", [0, 0, lean]);
  // Water tower on the rise.
  const [tx, tf] = [13, 74];
  const ty = ground(tx, tf);
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) h.bar(v(tx + a * 2.2, ty - 1, -tf + b * 2.2), v(tx + a * 1.5, ty + 9, -tf + b * 1.5), 0.17, 0.14, "#4a3423", 5);
  for (const y of [3, 6]) for (const s of [-1, 1]) h.bar(v(tx - 2, ty + y - 2.6, -tf + s * 2), v(tx + 1.7, ty + y + 0.8, -tf + s * 1.7), 0.07, 0.07, "#4a3423", 4);
  h.add(new THREE.CylinderGeometry(2.7, 2.7, 3.6, 14), new THREE.Matrix4().makeTranslation(tx, ty + 10.8, -tf), "#6b452c");
  h.add(new THREE.ConeGeometry(3, 1.5, 14), new THREE.Matrix4().makeTranslation(tx, ty + 13.3, -tf), "#553522");
  return h.made();
}

/** What the sun leaves on the ground behind everything that stands. */
function shadows(of: THREE.BufferGeometry) {
  const p = of.attributes.position;
  const out = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const t = Math.max(0, y - ground(x, -z)) / SUN.y;
    const [gx, gz] = [x - SUN.x * t, Math.min(-1.25, z - SUN.z * t)];
    out.set([gx, ground(gx, -gz) + 0.012 + -gz * 0.0012, gz], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(out, 3));
  return g;
}

function land() {
  const g = new THREE.BufferGeometry();
  const p: number[] = [];
  const idx: number[] = [];
  const [cols, rows] = [72, 84];
  for (let j = 0; j <= rows; j++) {
    const far = 0.02 + 150 * (j / rows) ** 2.2;
    for (let i = 0; i <= cols; i++) {
      const s = (i / cols) * 2 - 1;
      const x = s * Math.abs(s) ** 0.5 * (7 + far * 1.5);
      p.push(x, ground(x, far), -far);
      if (i < cols && j < rows) {
        const a = j * (cols + 1) + i;
        idx.push(a, a + 1, a + cols + 2, a, a + cols + 2, a + cols + 1);
      }
    }
  }
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Flat-topped hills in a line. `x` is across, `y` the height, `face` how far down from the rim. */
function mesas(far: number, tall: number, seed: number) {
  const r = dice(seed);
  const wide = far * 1.5;
  const hills = Array.from({ length: 9 }, (_, i) => ({ x: ((i + 0.2 + r() * 0.6) / 9) * 2 * wide - wide, w: wide * (0.05 + r() * 0.1), h: tall * (0.45 + r() * 0.55), s: wide * (0.015 + r() * 0.03) }));
  const n = 420;
  const [p, idx]: number[][] = [[], []];
  for (let i = 0; i <= n; i++) {
    const x = (i / n) * 2 * wide - wide;
    let top = tall * 0.13 + Math.sin(x * 0.05 + seed) * tall * 0.05;
    for (const m of hills) top = Math.max(top, m.h * (1 - 0.72 * smooth(m.w, m.w + m.s, Math.abs(x - m.x)) - 0.28 * smooth(m.w + m.s, m.w + m.s * 4.5, Math.abs(x - m.x))));
    top += (Math.sin(x * 0.7) + Math.sin(x * 1.9 + 1)) * tall * 0.006 + r() * tall * 0.004;
    p.push(x, -3, -far, x, top, -far);
    if (i < n) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setIndex(idx);
  return g;
}

function signFace() {
  const c = document.createElement("canvas");
  [c.width, c.height] = [512, 288];
  const g = c.getContext("2d")!;
  g.fillStyle = "#b9a679"; g.fillRect(0, 0, 512, 288);
  g.strokeStyle = "#3c2c1c"; g.lineWidth = 9; g.strokeRect(16, 16, 480, 256);
  g.fillStyle = "#35271a"; g.textAlign = "center";
  g.font = "700 84px 'Share Tech Mono', monospace"; g.fillText("NO WATER", 256, 122);
  g.font = "700 72px 'Share Tech Mono', monospace"; g.fillText("40 MILES", 256, 222);
  const r = dice(5);
  for (let i = 0; i < 340; i++) {
    g.fillStyle = `rgba(${95 + r() * 40},${48 + r() * 24},24,${0.08 + r() * 0.3})`;
    const [x, y] = [r() * 512, r() < 0.6 ? r() * 40 : r() * 288];
    g.fillRect(x, y, 1 + r() * 5, 4 + r() * 50);
  }
  for (const [x, y] of [[92, 210], [402, 60], [440, 190]]) { g.fillStyle = "#6f4322"; g.beginPath(); g.arc(x, y, 15, 0, 7); g.fill(); g.fillStyle = "#1d130b"; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  t.anisotropy = 4;
  return t;
}

/** The Mojave outside the doors, all of it made here. Its origin is the doorsill; it lies towards -z. */
export function buildWasteland() {
  const group = new THREE.Group();
  const uniforms = { sun: { value: SUN }, time: { value: 0 }, mud: { value: mud() }, face: { value: signFace() } };
  const junk: { dispose(): void }[] = [uniforms.mud.value, uniforms.face.value];
  const add = (g: THREE.BufferGeometry, vertexShader: string, body: string, more: THREE.ShaderMaterialParameters = {}, order = 0) => {
    const m = new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader: `varying vec3 vAt; varying vec3 vN; varying vec3 vC; uniform sampler2D mud; uniform sampler2D face; ${AIR} void main(){ ${body} }`, ...more });
    const mesh = new THREE.Mesh(g, m);
    mesh.frustumCulled = false;
    mesh.renderOrder = order;
    group.add(mesh);
    junk.push(g, m);
    return mesh;
  };
  const plain = PLACE.replace("attribute vec3 tint;", "").replace("vC = tint;", "vC = vec3(uv,0.0);");

  const stand = things();
  add(stand, PLACE, `
    vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
    float lit = max(dot(n, sun), 0.0); float rim = pow(max(dot(normalize(vAt-cameraPosition), sun), 0.0), 6.0);
    vec3 c = vC*(vec3(0.6,0.56,0.52)+0.25*n.y+vec3(1.3,0.95,0.6)*lit+vec3(0.25,0.15,0.06)*rim);
    gl_FragColor = vec4(done(air(c, vAt, 0.0105)), 1.0);`, { side: THREE.DoubleSide });
  const sign = add(new THREE.PlaneGeometry(1.44, 0.8), plain, `
    vec3 c = texture2D(face, vC.xy).rgb*vec3(0.84,0.78,0.7); gl_FragColor = vec4(done(air(c, vAt, 0.0105)), 1.0);`);
  sign.position.set(2.55, 1.86, -9.4 + 0.072);
  sign.rotation.z = -0.11;
  add(land(), plain, `
    float far = -(vAt.z+4.5), x = vAt.x+1.7; float dist = length(vAt-cameraPosition);
    vec4 near = texture2D(mud, vec2(x,far)*0.23); vec4 wide = texture2D(mud, vec2(far,x)*0.031);
    float crack = mix(near.r, 0.86, smoothstep(9.0,34.0,dist));
    vec3 c = mix(vec3(0.60,0.42,0.25), vec3(0.74,0.55,0.34), wide.g*0.7+near.b*0.35);
    c *= (0.5+0.5*crack)*(0.82+0.3*near.g)*(0.86+0.24*wide.r);
    float mid = 1.2-far*0.1-7.0*smoothstep(18.0,95.0,far); float w = abs(x-mid)+(wide.b-0.5)*0.5+(near.b-0.5)*0.25;
    float tar = (1.0-smoothstep(2.35,2.75,w))*smoothstep(2.0,3.2,far+near.b*0.8);
    vec3 t = vec3(0.37,0.31,0.255)*(0.72+0.28*texture2D(mud, vec2(x,far)*0.11).r)*(0.85+0.3*near.g);
    float dash = (1.0-smoothstep(0.05,0.075,abs(x-mid)))*step(0.45,fract(far*0.22))*step(0.3,near.b+near.g*0.4);
    t = mix(t, vec3(0.70,0.55,0.27), dash*0.75);
    float sand = smoothstep(0.42,0.66,texture2D(mud, vec2(x*0.05,far*0.027)+0.3).g*0.5+wide.b*0.45);
    c = mix(c, t, tar*(1.0-0.75*sand));
    float lit = 0.62+1.15*max(dot(normalize(vN), sun), 0.0);
    c *= lit*vec3(1.08,0.98,0.86);
    gl_FragColor = vec4(done(air(c, vAt, 0.0105)), 1.0);`);
  add(shadows(stand), PLACE.replace("attribute vec3 tint;", "").replace("vC = tint;", "vC = vec3(0.0);").replace("vN = normal;", "vN = vec3(0.0);"), `
    float l = length(vAt-cameraPosition); gl_FragColor = vec4(0.2,0.12,0.09, 0.5*exp(-l*0.026));`, { transparent: true, side: THREE.DoubleSide, depthFunc: THREE.LessDepth }, 1);
  for (const [far, tall, seed, thick] of [[118, 16, 3, 0.0068], [175, 34, 12, 0.0056], [260, 60, 27, 0.0046]]) add(mesas(far, tall, seed), plain, `
    float gully = texture2D(mud, vec2(vAt.x*0.013, vAt.y*0.0012)).g*0.6+texture2D(mud, vec2(vAt.x*0.047, vAt.y*0.004)).g*0.4;
    float band = 0.5+0.5*sin(vAt.y*0.85+gully*2.5);
    vec3 c = mix(vec3(0.42,0.235,0.15), vec3(0.60,0.37,0.23), band*0.55+gully*0.45)*(0.72+0.5*gully);
    float low = 1.0-smoothstep(-2.0, 9.0, vAt.y);
    c = air(c, vAt, ${thick.toFixed(4)}); vec3 d = normalize(vAt-cameraPosition);
    gl_FragColor = vec4(done(mix(c, sky(vec3(d.x,0.02,d.z)), low*0.55)), 1.0);`, { side: THREE.DoubleSide });
  // The sky last of the solid things: only where nothing stands in front of it.
  add(new THREE.SphereGeometry(330, 24, 14), plain, `
    vec3 d = normalize(vAt-cameraPosition); vec3 c = sky(d); float s = dot(d, sun);
    vec2 q = d.xz/(max(d.y,0.0)+0.12);
    float cloud = texture2D(mud, q*vec2(0.018,0.075)+time*0.0006).g*0.6+texture2D(mud, q*vec2(0.05,0.16)-time*0.0004).g*0.4;
    c += vec3(0.13,0.1,0.07)*smoothstep(0.44,0.72,cloud)*smoothstep(0.03,0.2,d.y);
    c = mix(c, vec3(1.4), smoothstep(0.9992,0.99965,s));
    gl_FragColor = vec4(done(c), 1.0);`, { side: THREE.BackSide }, 0.5);

  // Dust on the wind, from the desert floor to just inside the room.
  const r = dice(99);
  const count = 150;
  const seeds = new Float32Array(count * 3).map(() => r());
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(seeds, 3));
  const m = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false,
    vertexShader: `uniform float time; varying float vA; void main(){
      vec3 p = vec3(fract(position.x+time*(0.02+position.z*0.03))*7.0-3.5, position.y*2.5+0.12*sin(time*0.8+position.x*40.0), 1.1-position.z*8.0);
      vec4 e = viewMatrix*modelMatrix*vec4(p,1.0); vA = smoothstep(0.35,1.0,-e.z)*(0.25+0.45*position.y); if (p.z > -0.25 && abs(p.x) > 0.8) vA = 0.0;
      gl_Position = projectionMatrix*e; gl_PointSize = clamp((7.0+9.0*position.x)/max(-e.z,0.3), 1.5, 9.0); }`,
    fragmentShader: `varying float vA; void main(){ float d = length(gl_PointCoord-0.5)*2.0; gl_FragColor = vec4(1.0,0.84,0.58, vA*(1.0-smoothstep(0.1,1.0,d))*0.6); }`,
  });
  const dust = new THREE.Points(g, m);
  dust.frustumCulled = false;
  dust.renderOrder = 3;
  group.add(dust);
  junk.push(g, m);

  return {
    group,
    live: (dt: number) => void (uniforms.time.value += dt),
    dispose: () => junk.forEach((x) => x.dispose()),
  };
}
