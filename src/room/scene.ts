/** The launcher's own room, drawn only when something in it moves. */
import * as THREE from "three";
import { hangDoor, splitDoor } from "./door";
import { BENCH_LINES, buildHaze, buildProps, FRAGMENT, GRAIN, freed, glass, LIT, SHINE, STORE_LINES, unpack, VERTEX } from "./parts";
import { zone } from "./zones";
import { MARKS, STOPS, viewAt, type Pose, type StopId, type View } from "./path";

const SURFACES = ["wood", "panel", "plaster", "concrete", "floor", "carpet", "ceiling", "metal", "coat", "hide", "stone", "atlas", "posters", "show-fallout", "show-fallout-4", "show-76-pets"];
/** The changing picture frames each hang on one picture here. */
const SHOWS: Record<string, string> = { show0: "show-fallout", show1: "show-fallout-4", show2: "show-76-pets" };
const FOV = { wide: 58, tall: 70 };
/** The stills are 16:9 and 9:16. The live picture is cropped the way `object-fit: cover` crops them, so it lands exactly on top. */
const SHAPE = { wide: 16 / 9, tall: 9 / 16 };

export interface RoomInfo { gpu: string; calls: number; triangles: number; textures: number; geometries: number; programs: number; dpr: number; draws: number; along: number }
export interface LiveRoom {
  resize(w: number, h: number): void;
  /** Where on the walk the page is: 0 at the first stop, 1 at the second. `now` goes there without walking. */
  go(along: number, now?: boolean): void;
  /** -1 to 1 across and down the window. */
  look(x: number, y: number): void;
  /** Off while nothing of the room shows: not one frame is drawn. */
  awake(on: boolean): void;
  /** Steps up to a station's screen, or back from it. */
  lean(id: StopId | null): Promise<void>;
  door(open: boolean): void;
  radio(on: boolean, mc: number): void;
  info(): RoomInfo;
  close(): void;
}

const inflate = (r: Response) => new Response(r.body!.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
const load = async (url: string) => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return r;
};
const breath = () => new Promise<void>((done) => requestAnimationFrame(() => done()));
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** `marks` are the page's own labels, moved to sit on the things they name. */
export async function openRoom(canvas: HTMLCanvasElement, base: string, marks: Map<StopId, HTMLElement>, sharp = 0): Promise<LiveRoom> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, stencil: false, powerPreference: "low-power", preserveDrawingBuffer: sharp > 0 });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setClearColor(0x0a0806, 1);
  const gl = renderer.getContext();
  const named = gl.getExtension("WEBGL_debug_renderer_info");
  const gpu = named ? String(gl.getParameter(named.UNMASKED_RENDERER_WEBGL)) : "";
  if (!sharp && /SwiftShader|Basic Render|llvmpipe/i.test(gpu)) {
    renderer.dispose();
    throw new Error("no graphics chip");
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV.wide, 1, 0.05, 400);
  camera.rotation.order = "YXZ";
  const textures: THREE.Texture[] = [];
  const picture = async (slot: string) => {
    const blob = await (await load(`${base}room/${slot}.webp`)).blob();
    const image = await createImageBitmap(blob, { imageOrientation: "flipY" });
    const t = new THREE.Texture(image);
    t.flipY = false;
    t.needsUpdate = true;
    t.onUpdate = () => image.close();
    t.colorSpace = slot === "grain" ? THREE.NoColorSpace : THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = slot === "atlas" || slot === "posters" || slot.startsWith("show") ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
    t.anisotropy = slot === "grain" ? 2 : 6;
    textures.push(t);
    return t;
  };
  let got: [ArrayBuffer, THREE.Texture, ...THREE.Texture[]];
  try {
    got = (await Promise.all([load(`${base}room/room.dat`).then(inflate), picture("grain"), ...SURFACES.map(picture)])) as typeof got;
  } catch (e) {
    textures.forEach((t) => t.dispose());
    renderer.dispose();
    throw e;
  }
  const [file, grain, ...maps] = got;
  const { geometry, head } = unpack(file);
  await breath();
  const white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
  white.needsUpdate = true;
  const [storeGlass, benchGlass] = [glass(STORE_LINES), glass(BENCH_LINES)];
  textures.push(white, storeGlass, benchGlass);
  const day = { value: 0 };
  const materials = head.groups.map(({ slot }) => {
    const map = slot === "screen" ? storeGlass : slot === "bench" ? benchGlass : slot === "glow" ? maps[SURFACES.indexOf("atlas")] : (maps[SURFACES.indexOf(SHOWS[slot] ?? slot)] ?? white);
    const screen = slot === "screen" || slot === "bench";
    const lit = screen || slot === "glow" || slot === "bulb";
    const shine = SHINE[slot];
    return new THREE.ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: lit ? LIT : FRAGMENT,
      defines: lit ? (screen ? { PICTURE: 1 } : {}) : { ...(shine && { SHINY: 1 }), ...(GRAIN[slot] && { GRAIN: 1 }) },
      uniforms: { map: { value: map }, day, grain: { value: grain }, fine: { value: GRAIN[slot] ?? 1 }, range: { value: head.range }, gain: { value: screen ? 1.5 : 1 }, shine: { value: new THREE.Vector2(...(shine ?? [0, 1])) } },
    });
  });
  const door = hangDoor(splitDoor(geometry, head.groups, head.range), materials, head.groups.map((g) => g.slot), day);
  const crop = zone(geometry);
  geometry.index!.onUpload(freed);
  const room = new THREE.Mesh(geometry, materials);
  room.frustumCulled = false;
  room.matrixAutoUpdate = false;
  const haze = buildHaze(false);
  const props = buildProps();
  props.radio({ on: false, mc: 101 });
  scene.add(room, door.group, haze.group, props.group);

  // Everything goes to the graphics chip a piece at a time, so the page keeps scrolling meanwhile.
  for (const t of textures) {
    renderer.initTexture(t);
    await breath();
  }
  // The desert behind the doors is drawn once now, unseen, so that opening them later costs nothing.
  const hidden: THREE.Object3D[] = [];
  scene.traverse((o) => void (o.visible || hidden.push(o)));
  for (const o of hidden) o.visible = true;
  await renderer.compileAsync(scene, camera);
  for (const child of [room, door.group, haze.group, props.group]) {
    for (const other of scene.children) other.visible = other === child;
    camera.position.set(-1.7, 1.6, 4);
    camera.updateMatrixWorld();
    renderer.render(scene, camera);
    await breath();
  }
  for (const child of scene.children) child.visible = true;
  for (const o of hidden) o.visible = false;

  let [w, h, tall] = [1, 1, false];
  let detail = 1; // of the screen's own pixels, while moving
  let now = 0;

  let draws = 0;
  const most = () => Math.min(1.25, window.devicePixelRatio || 1);
  const fit = (rest: boolean) => {
    // Standing still gets one finer picture, which smooths the edges; walking gets what the chip keeps up with.
    const dpr = sharp || (rest ? Math.min(2, Math.max(most(), Math.sqrt(2.6e6 / (w * h)))) : most() * detail);
    if (Math.abs(dpr - now) < 0.001 && canvas.width === Math.floor(w * dpr)) return;
    now = dpr;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
  };

  const view: View = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, right: 0, up: 0 };
  const at = { along: 0, x: 0, y: 0 };
  const to = { along: 0, x: 0, y: 0 };
  let close: { pose: Pose; from: number; to: number; t: number; done: () => void } | null = null;
  let near = 0;
  let nearPose: Pose = STOPS[1].lean!;
  let awake = false;
  let raf = 0;
  let last = 0;
  let settle = 0;
  let still = true;
  const spot = new THREE.Vector3();
  const pace = new Float32Array(40);
  let paced = 0;

  const draw = (time: number) => {
    viewAt(at.along, tall, view);
    // The head turns a little towards the pointer, and leans the other way so near things slide past far ones.
    const calm = 1 - near;
    const turn = at.x * 0.075 * calm;
    const side = at.x * 0.09 * calm;
    view.x += Math.cos(view.yaw) * side;
    view.z += Math.sin(view.yaw) * side;
    view.y -= at.y * 0.035 * calm;
    view.yaw += turn;
    view.pitch -= at.y * 0.035 * calm;
    if (near) {
      const k = near;
      for (const key of ["x", "y", "z", "yaw", "pitch"] as const) view[key] += (nearPose[key] - view[key]) * k;
      view.right *= 1 - k;
      view.up *= 1 - k;
    }
    camera.position.set(view.x, view.y, view.z);
    camera.rotation.set(view.pitch, -view.yaw, 0);
    camera.updateMatrixWorld();
    const shape = tall ? SHAPE.tall : SHAPE.wide;
    const p = camera.projectionMatrix.elements;
    const high = 1 / Math.tan(((tall ? FOV.tall : FOV.wide) * Math.PI) / 360);
    const [cx, cy] = w / h < shape ? [shape / (w / h), 1] : [1, w / h / shape];
    p[0] = (high / shape) * cx;
    p[5] = high * cy;
    p[8] = -view.right * cx;
    p[9] = -view.up * cy;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    haze.update(time / 1000, camera);
    crop(camera, near ? null : at.along);
    door.watch(camera);
    renderer.render(scene, camera);
    draws++;
    if (at.along < 0.9) for (const mark of MARKS) {
      const el = marks.get(mark.id);
      if (!el) continue;
      spot.fromArray(mark.at).project(camera);
      const x = ((spot.x + 1) * w) / 2;
      // A label goes with its thing: when that is out of the picture, so is the label.
      el.toggleAttribute("data-out", x < 0 || x > w);
      el.style.transform = `translate3d(${Math.max(64, Math.min(w - 88, x))}px,${((1 - spot.y) * h) / 2}px,0) translate(-50%,-100%)`;
    }
  };

  const rest = () => {
    clearTimeout(settle);
    settle = window.setTimeout(() => {
      if (!awake || raf || w < 2) return;
      fit(true);
      draw(performance.now());
    }, 160);
  };
  /** Too many slow frames in a row mean the picture is too big for this computer. */
  const judge = (ms: number) => {
    if (ms > 200) return;
    pace[paced++] = ms;
    if (paced < pace.length) return;
    paced = 0;
    pace.sort();
    if (pace[20] > 20 && detail > 0.6) detail = Math.max(0.6, detail - 0.12);
  };
  const frame = (time: number) => {
    raf = 0;
    if (!awake) return;
    if (last) judge(time - last);
    const dt = last ? Math.min(0.05, (time - last) / 1000) : 1 / 60;
    last = time;
    const follow = 1 - Math.exp(-dt * 7.5);
    at.along += (to.along - at.along) * follow;
    const glance = 1 - Math.exp(-dt * 4);
    at.x += (to.x - at.x) * glance;
    at.y += (to.y - at.y) * glance;
    let going = Math.abs(to.along - at.along) > 0.0006 || Math.abs(to.x - at.x) + Math.abs(to.y - at.y) > 0.004;
    if (!going) at.along = to.along;
    if (close) {
      close.t = Math.min(1, close.t + dt / 0.62);
      near = close.from + (close.to - close.from) * ease(close.t);
      going = true;
      if (close.t === 1) {
        const { done } = close;
        close = null;
        done();
      }
    }
    // While the doors stand open the dust keeps drifting.
    going = door.live(dt, still && door.open === 1) || going;
    fit(false);
    draw(time);
    if (going) wake();
    else {
      last = 0;
      rest();
    }
  };
  const wake = () => {
    if (!awake || raf) return;
    clearTimeout(settle);
    raf = requestAnimationFrame(frame);
  };

  const pointer = matchMedia("(hover: hover)");
  still = !pointer.matches;
  if (sharp) still = true;
  return {
    resize(nw, nh) {
      [w, h, tall] = [nw, nh, nw / nh < 0.8];
      detail = 1;
      if (!awake && !sharp) return;
      fit(false);
      draw(performance.now());
      wake();
    },
    go(along, at_once) {
      to.along = along;
      if (at_once) at.along = along;
      wake();
    },
    look(x, y) {
      [to.x, to.y] = [x, y];
      wake();
    },
    awake(on) {
      if (awake === on) return;
      awake = on;
      last = 0;
      if (on) wake();
      else {
        cancelAnimationFrame(raf);
        raf = 0;
        clearTimeout(settle);
      }
    },
    lean(id) {
      const pose = id && STOPS.find((s) => s.id === id)?.lean;
      if (id && !pose) return Promise.resolve();
      if (pose) nearPose = pose;
      if (!awake) {
        near = pose ? 1 : 0;
        return Promise.resolve();
      }
      close?.done();
      return new Promise((done) => {
        close = { pose: nearPose, from: near, to: pose ? 1 : 0, t: 0, done };
        wake();
      });
    },
    door(open) {
      void door.swing(open ? 1 : 0, sharp ? 1 : open ? 1500 : 900);
      wake();
    },
    radio(on, mc) {
      props.radio({ on, mc });
      wake();
    },
    info() {
      const { render, memory, programs } = renderer.info;
      return { gpu, calls: render.calls, triangles: render.triangles, textures: memory.textures, geometries: memory.geometries, programs: programs?.length ?? 0, dpr: now, draws, along: at.along };
    },
    close() {
      awake = false;
      cancelAnimationFrame(raf);
      clearTimeout(settle);
      props.dispose();
      door.dispose();
      haze.dispose();
      geometry.dispose();
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();
    },
  };
}
