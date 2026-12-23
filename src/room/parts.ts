/** The room's own materials, lamps and radio, as they are in the launcher (SteamPulse/src/world/stage.ts). */
import * as THREE from "three";
import { SUN } from "./wasteland";

/** How often the fine grain repeats inside one repeat of a surface, so it is always about 35 cm wide. */
export const GRAIN: Record<string, number> = { wood: 4, panel: 3, plaster: 7, concrete: 7, floor: 6, carpet: 3, ceiling: 2, metal: 3, coat: 2, hide: 2, stone: 3 };
/** How much of the lamps a surface mirrors, and how tightly. */
export const SHINE: Record<string, [number, number]> = { wood: [0.16, 38], panel: [0.06, 26], floor: [0.07, 22], metal: [0.14, 30], coat: [0.2, 55], hide: [0.07, 18], stone: [0.14, 45] };

export const VERTEX = `
attribute vec4 light; varying vec2 vUv; varying vec3 vLight; varying vec3 vNormal; varying vec3 vEye; varying vec3 vAt;
void main(){ vec3 p = (modelMatrix*vec4(position*12.0-6.0,1.0)).xyz; vUv = uv; vLight = light.rgb; vNormal = mat3(modelMatrix)*normal; vAt = p; vEye = cameraPosition-p; gl_Position = projectionMatrix*viewMatrix*vec4(p,1.0); }`;
/** Film-like response, with cool shadows and warm lights the way the wasteland is graded. */
const FILM = `
vec3 film(vec3 c){ c *= 1.12; c = mix(vec3(dot(c, vec3(0.3,0.59,0.11))), c, 0.8); c = (c*(2.51*c+0.03))/(c*(2.43*c+0.59)+0.14); float l = dot(c, vec3(0.3,0.59,0.11));
 
 #ifndef PICTURE
 c = mix(c*vec3(0.88,1.03,0.99), c*vec3(1.05,1.0,0.9), smoothstep(0.0,0.45,l));
 #endif
 return pow(clamp(c,0.0,1.0), vec3(0.4545)); }`;
export const FRAGMENT = `
uniform sampler2D map; uniform sampler2D grain; uniform float fine; uniform float range; uniform float day; uniform vec2 shine; varying vec2 vUv; varying vec3 vLight; varying vec3 vNormal; varying vec3 vEye; varying vec3 vAt; ${FILM}
void main(){
 vec3 light = vLight*vLight*range;
 if (day > 0.0) {
  // Daylight through the open doors: a glow around them, and the sun itself where it reaches in.
  vec3 n = normalize(vNormal), sun = vec3(${SUN.toArray().map((x) => x.toFixed(4)).join()});
  vec3 d = vec3(-1.7,1.2,-4.75)-vAt; float far = dot(d,d); float t = max((-4.5-vAt.z)/sun.z, 0.0); vec2 g = vAt.xy+sun.xy*t; float soft = 0.02+0.035*t;
  float beam = (1.0-smoothstep(0.93-soft,0.93+soft,abs(g.x+1.7)))*(1.0-smoothstep(2.29-soft,2.29+soft,g.y))*exp(-t*0.16);
  // A surface keeps its own colour, which the bake holds in its light.
  vec3 own = vLight*vLight+0.012; own = mix(vec3(1.0), own/max(own.r,max(own.g,own.b)), 0.75);
  light += day*own*(vec3(1.0,0.74,0.46)*1.5*(0.45+0.55*max(dot(n,normalize(d)),0.0))/(0.9+far)+vec3(1.0,0.76,0.5)*3.0*beam*max(dot(n,sun),0.0));
 }
 vec3 base = texture2D(map, vUv, -0.5).rgb;
 #ifdef GRAIN
  // Fine grain, lit a little from one side, for what the painted picture is too coarse to hold.
  vec2 g = vUv*fine; float a = texture2D(grain, g).r, b = texture2D(grain, g+vec2(0.003,0.004)).r;
  base *= 1.0+(a-0.5)*0.4+(a-b)*0.9;
 #endif
 vec3 c = base*light;
 #ifdef SHINY
  vec3 n = normalize(vNormal), e = normalize(vEye); float s = 0.0;
  s += pow(max(dot(n, normalize(e+normalize(vec3(0.25,2.2,0.75)-vAt))),0.0), shine.y);
  s += 0.6*pow(max(dot(n, normalize(e+normalize(vec3(1.7,2.83,-2.3)-vAt))),0.0), shine.y);
  s += 0.6*pow(max(dot(n, normalize(e+normalize(vec3(3.75,1.28,-4.15)-vAt))),0.0), shine.y);
  c += light*s*shine.x*(0.4+2.0*base.g);
 #endif
 // Dusty air between the eye and the far wall.
 c = mix(c, vec3(0.06,0.047,0.036), 1.0-exp(-length(vEye)*0.028));
 gl_FragColor = vec4(film(c),1.0); }`;
export const LIT = `uniform sampler2D map; uniform float range; uniform float gain; varying vec2 vUv; varying vec3 vLight; ${FILM}
void main(){ vec3 c = vLight*vLight*range*2.0; c *= texture2D(map, vUv).rgb*gain; gl_FragColor = vec4(film(c),1.0); }`;

interface Head { points: number; corners: number; range: number; groups: { slot: string; start: number; count: number }[] }

export function unpack(file: ArrayBuffer) {
  const size = new DataView(file).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 4, size))) as Head;
  let at = 4 + size;
  const take = <T>(make: (from: number) => T, bytes: number): T => {
    const part = make(at);
    at += bytes;
    return part;
  };
  const n = head.points;
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(take((o) => new Uint16Array(file, o, n * 4), n * 8), 4, true));
  geometry.setAttribute("normal", new THREE.BufferAttribute(take((o) => new Int8Array(file, o, n * 4), n * 4), 4, true));
  geometry.setAttribute("light", new THREE.BufferAttribute(take((o) => new Uint8Array(file, o, n * 4), n * 4), 4, true));
  geometry.setAttribute("uv", new THREE.BufferAttribute(take((o) => new Float32Array(file, o, n * 2), n * 8), 2));
  const index = take((o) => new Uint32Array(file, o, head.corners), head.corners * 4);
  for (let i = 0, top = 0; i < index.length; i++) {
    const step = index[i];
    index[i] = top - step;
    if (step === 0) top++;
  }
  geometry.setIndex(new THREE.BufferAttribute(index, 1));
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0.5, 0.5, 0.5), 1);
  // The graphics chip has its own copy once it is uploaded.
  for (const a of Object.values(geometry.attributes)) (a as THREE.BufferAttribute).onUpload(freed);
  return { geometry, head };
}
export function freed(this: THREE.BufferAttribute) {
  this.array = new Uint8Array(0) as never;
}

export const STORE_LINES = ["ROBCO INDUSTRIES UNIFIED OPERATING SYSTEM", "COPYRIGHT 2075-2077 ROBCO INDUSTRIES", "-SERVER 1-", "=", "", "  PLASMA LAUNCHER", "", "  > Store catalog", "  > Search every game on Steam", "  > Smooth on this PC", "  > On sale today", "  > Saved for later", "", "  > []"];
export const BENCH_LINES = ["ROBCO INDUSTRIES (TM) TEST BENCH", "=", "", "  UNIT ON TEST: THIS PC", "", "  PROCESSOR  ################..", "  GRAPHICS   #########.........", "  MEMORY     ############......", "", "  > Read hardware", "  > []"];

/** The picture on a distant terminal, drawn once. */
export function glass(lines: string[]) {
  const c = document.createElement("canvas");
  [c.width, c.height] = [1536, 1104];
  const g = c.getContext("2d")!;
  g.scale(2, 2);
  // Bone-amber phosphor, matching the terminal palette. Green is not the default screen colour.
  g.fillStyle = "#120e09";
  g.fillRect(0, 0, 768, 552);
  const glare = g.createRadialGradient(430, 210, 20, 384, 276, 470);
  glare.addColorStop(0, "#5c4520");
  glare.addColorStop(0.55, "#33260f");
  glare.addColorStop(1, "#090705");
  g.fillStyle = glare;
  g.fillRect(0, 0, 768, 552);
  g.fillStyle = "#f6e8c6";
  g.shadowColor = "#f2b24c";
  g.shadowBlur = 9;
  g.font = '25px "Share Tech Mono", Consolas, monospace';
  lines.forEach((line, i) => {
    const y = 58 + i * 34;
    if (line === "=") g.fillRect(44, y - 12, 680, 4);
    else if (line.startsWith("  ") || !line) g.fillText(line.replace("[]", "\u2588"), 40, y);
    else { g.textAlign = "center"; g.fillText(line, 384, y); g.textAlign = "left"; }
  });
  g.shadowBlur = 0;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Raw display colour: the room shader writes display values directly, so these props do too. */
function displayColor(hex: string) {
  const n = parseInt(hex.replace("#", ""), 16);
  return new THREE.Color().setRGB(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}
function flat(hex: string, extra: THREE.MeshBasicMaterialParameters = {}) {
  return new THREE.MeshBasicMaterial({ color: displayColor(hex), ...extra });
}

/**
 * The moving parts of the desk radio. The radio itself is baked into the room (design/room/room.ts,
 * `radio`); this adds its needle, and dims the dial while the set is off. Every size below is measured
 * from that function, so a change there needs one here.
 */
export function buildProps() {
  const group = new THREE.Group();
  const trash: { dispose(): void }[] = [];
  const part = (geo: THREE.BufferGeometry, mat: THREE.Material, parent: THREE.Object3D) => {
    trash.push(geo, mat);
    const mesh = new THREE.Mesh(geo, mat);
    parent.add(mesh);
    return mesh;
  };
  group.position.set(-1.3, 0.765, 0.27);
  group.rotation.y = 0.13;
  const dial = new THREE.Group();
  dial.position.set(0.128, 0.2255, 0.1325);
  group.add(dial);
  // The dial's lamp: a dark pane over the lit face while the radio is off, a soft bloom while it plays.
  const pane = flat("#0d0805", { transparent: true, opacity: 0.55, depthWrite: false });
  part(new THREE.CircleGeometry(0.081, 40), pane, dial).position.z = 0.001;
  const lamp = flat("#f2b24c", { transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  part(new THREE.CircleGeometry(0.081, 40), lamp, dial).position.z = 0.0015;
  const needle = new THREE.Group();
  needle.position.z = 0.0035;
  dial.add(needle);
  part(new THREE.BoxGeometry(0.0038, 0.082, 0.0016), flat("#a3261a"), needle).position.y = 0.03;
  const cap = part(new THREE.CircleGeometry(0.0105, 20), flat("#2c1a0d"), dial);
  cap.position.z = 0.0062;
  return {
    group,
    /** The printed scale runs from 88 at 120 degrees left of upright to 108 at 120 degrees right. */
    radio(state: { on: boolean; mc: number; name?: string }) {
      const along = (Math.max(88, Math.min(108, state.mc)) - 88) / 20;
      needle.rotation.z = ((120 - along * 240) * Math.PI) / 180;
      pane.opacity = state.on ? 0 : 0.55;
      lamp.opacity = state.on ? 0.1 : 0;
    },
    dispose() {
      trash.forEach((t) => t.dispose());
    },
  };
}

/** Lamp halos, sunbeams and dust: a handful of see-through shapes added on top. */
export function buildHaze(high: boolean) {
  const group = new THREE.Group();
  const trash: { dispose(): void }[] = [];
  const glowing = (rgb: number[], shape: string) => {
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { rgb: { value: new THREE.Vector3(...rgb) } },
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
      fragmentShader: `uniform vec3 rgb; varying vec2 vUv; void main(){ float a; ${shape} gl_FragColor = vec4(rgb*a, 1.0); }`,
    });
    trash.push(m);
    return m;
  };
  const halos: THREE.Mesh[] = [];
  const HALO = "float d = length(vUv-0.5)*2.0; a = max(0.0, 1.0-d); a = a*a*a;";
  for (const [x, y, z, s, r, g, b] of [
    [0.25, 2.2, 0.75, 1.0, 0.5, 0.3, 0.13], [3.75, 1.24, -4.05, 1.7, 0.42, 0.24, 0.09], [-1.7, 2.66, -4.2, 1.9, 0.5, 0.07, 0.03], [1.7, 2.82, -2.3, 1.6, 0.06, 0.06, 0.045], [-2.1, 2.82, -2.3, 1.6, 0.075, 0.06, 0.036], [-3.95, 2.48, -4.2, 0.9, 0.1, 0.065, 0.028],
    [-0.04, 1.14, 0.42, 0.9, 0.07, 0.045, 0.015], [4.4, 1.22, -1.0, 0.8, 0.06, 0.04, 0.014], [-3.1, 2.2, 3.9, 1.3, 0.3, 0.19, 0.08],
  ]) {
    const plane = new THREE.PlaneGeometry(s, s);
    trash.push(plane);
    const m = new THREE.Mesh(plane, glowing([r, g, b], HALO));
    m.position.set(x, y, z);
    halos.push(m);
    group.add(m);
  }
  // Sun through the boarded window: one slab of light per gap.
  const BEAM = "a = (1.0-vUv.x); a = a*a*smoothstep(0.0,0.3,vUv.y)*smoothstep(1.0,0.7,vUv.y);";
  for (const [y0, y1] of [[1.08, 1.32], [1.52, 1.86], [2.04, 2.26]]) {
    const run = 3.1;
    const beam = new THREE.BufferGeometry();
    const p: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];
    [1.45, 1.75, 2.25, 2.55].forEach((z, i) => {
      const o = i * 4;
      const [ex, ey, ez] = [5 - run, -run * 0.58, z - run * 0.116];
      p.push(4.98, y0, z, 4.98, y1, z, ex, y1 + ey, ez, ex, y0 + ey, ez);
      uv.push(0, 0, 0, 1, 1, 1, 1, 0);
      idx.push(o, o + 1, o + 2, o, o + 2, o + 3);
    });
    beam.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    beam.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    beam.setIndex(idx);
    trash.push(beam);
    group.add(new THREE.Mesh(beam, glowing([0.13, 0.095, 0.05], BEAM)));
  }
  // Dust, thickest where the light falls.
  const n = high ? 420 : 150;
  const dust = new THREE.BufferGeometry();
  const p = new Float32Array(n * 3);
  const s = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const near = i % 3;
    p[i * 3] = near === 0 ? 0.2 + (Math.random() - 0.5) * 2.4 : near === 1 ? 2.4 + Math.random() * 2.5 : (Math.random() - 0.5) * 9;
    p[i * 3 + 1] = 0.5 + Math.random() * 2;
    p[i * 3 + 2] = near === 0 ? 0.7 + (Math.random() - 0.5) * 2 : near === 1 ? 1.2 + Math.random() * 1.4 : (Math.random() - 0.5) * 8;
    s[i] = Math.random();
  }
  dust.setAttribute("position", new THREE.BufferAttribute(p, 3));
  dust.setAttribute("seed", new THREE.BufferAttribute(s, 1));
  const motes = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 } },
    vertexShader: "attribute float seed; uniform float t; varying float k; void main(){ vec3 p = position + vec3(sin(t*.13+seed*40.), sin(t*.1+seed*70.)*.6, cos(t*.11+seed*90.))*.16; vec4 v = viewMatrix*vec4(p,1.); k = (.25+.75*seed)*smoothstep(.3,1.,-v.z); gl_PointSize = clamp((2.+3.*seed)/max(.4,-v.z)*1.6,1.,4.); gl_Position = projectionMatrix*v; }",
    fragmentShader: "varying float k; void main(){ float d = length(gl_PointCoord-.5); gl_FragColor = vec4(vec3(.42,.34,.2)*k*smoothstep(.5,.1,d),1.); }",
  });
  trash.push(dust, motes);
  const points = new THREE.Points(dust, motes);
  points.frustumCulled = false;
  group.add(points);
  return {
    group,
    update(t: number, camera: THREE.Camera) {
      motes.uniforms.t.value = t;
      for (const m of halos) m.quaternion.copy(camera.quaternion);
    },
    dispose: () => trash.forEach((x) => x.dispose()),
  };
}
