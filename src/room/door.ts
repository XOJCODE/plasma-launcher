import * as THREE from "three";
import { buildWasteland } from "./wasteland";

/** Where the double doors stand in the room: the group origin in design/room/room.ts, `backWall`. */
const AT = { x: -1.7, z: -4.5 };
const HALF = 0.9575;
const TOP = 2.3135;
/** Just short of square, so a leaf never folds back into its own post. */
const WIDE = 1.53;
/** The frame, in metres from the middle of the sill. */
export const FRAME = { inner: 0.952, outer: 1.1, under: 2.303, over: 2.48, front: 0.145, back: -0.09 };
/** Where the wall rail and the skirting run on behind the doors, inside their thickness: height above the sill. */
const RAILS = [[-0.01, 0.165], [1.08, 1.16]];
const TRIM = { x: 0.985, y: 0.99, lift: 0.006 };

interface Group { slot: string; start: number; count: number }
type Where = "room" | "left" | "right" | "wall";

/** For the fragments of wall behind the doors: cut away while the doors are open. */
export const DOORWAY = `if (gap > 0.5 && abs(vAt.x - (${AT.x.toFixed(1)})) < 0.96 && vAt.y < 2.33) discard;`;

/**
 * The doors are baked into the room as one mesh. This takes the two leaves, and the wall behind them,
 * out of it into meshes of their own that share its vertices. Call before the first frame: the vertices
 * are let go once the graphics chip has them.
 */
export function splitDoor(geometry: THREE.BufferGeometry, groups: Group[], range: number) {
  const pos = geometry.attributes.position.array as Uint16Array;
  const from = geometry.index!.array as Uint32Array;
  const kept = new Uint32Array(from.length);
  const parts = { left: [] as number[], right: [] as number[], wall: [] as number[] };
  const made = { room: [] as [number, number, number][], left: [] as [number, number, number][], right: [] as [number, number, number][], wall: [] as [number, number, number][] };
  const read = (i: number, axis: number) => (pos[i * 4 + axis] / 65535) * 12 - 6;
  let n = 0;

  const sort = (slot: string, t: number): Where => {
    let [x0, x1, y0, y1, z0, z1, nearest] = [9, -9, 9, -9, 9, -9, 9];
    for (let k = 0; k < 3; k++) {
      const i = from[t + k];
      const [x, y, z] = [read(i, 0) - AT.x, read(i, 1), read(i, 2) - AT.z];
      x0 = Math.min(x0, x); x1 = Math.max(x1, x);
      y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      z0 = Math.min(z0, z); z1 = Math.max(z1, z);
      nearest = Math.min(nearest, Math.abs(x));
    }
    // Nothing of a leaf crosses the middle, so what does is wall.
    if (slot === "wood" && z1 < 0.061 && x0 < -0.004 && x1 > 0.004 && y1 < 2.3) return "wall";
    if (slot === "wood" && z0 > 0.0115 && z1 < 0.034 && x0 < 0.95 && x1 > -0.95 && RAILS.some(([low, high]) => y0 > low && y1 < high)) return "wall";
    if (slot === "wood" || slot === "coat") {
      // `nearest` leaves out the inner faces of the door posts, which touch the leaves.
      if (x0 >= -HALF && x1 <= HALF && y1 <= TOP && z0 > -0.01 && z1 < 0.2 && nearest < 0.9545) return x0 + x1 < 0 ? "left" : "right";
    }
    if (slot !== "coat" && x1 > -0.95 && x0 < 0.95 && y0 < 2.3 && z1 < 0.02 && z0 > -0.2) return "wall";
    return "room";
  };

  groups.forEach(({ slot, start, count }, i) => {
    const begun = { room: n, left: parts.left.length, right: parts.right.length, wall: parts.wall.length };
    const look = slot === "wood" || slot === "coat" || slot === "panel" || slot === "plaster";
    if (!look) {
      kept.set(from.subarray(start, start + count), n);
      n += count;
    } else {
      for (let t = start; t < start + count; t += 3) {
        const where = sort(slot, t);
        if (where === "room") {
          kept[n++] = from[t]; kept[n++] = from[t + 1]; kept[n++] = from[t + 2];
        } else parts[where].push(from[t], from[t + 1], from[t + 2]);
      }
    }
    made.room.push([begun.room, n - begun.room, i]);
    for (const w of ["left", "right", "wall"] as const) if (parts[w].length > begun[w]) made[w].push([begun[w], parts[w].length - begun[w], i]);
  });

  geometry.setIndex(new THREE.BufferAttribute(kept.slice(0, n), 1));
  made.room.forEach((g) => geometry.addGroup(...g));
  const tone = evenOut(geometry, [...parts.left, ...parts.right], range);
  const piece = (w: "left" | "right" | "wall") => {
    const g = new THREE.BufferGeometry();
    for (const [name, a] of Object.entries(geometry.attributes)) g.setAttribute(name, a);
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(parts[w]), 1));
    g.boundingSphere = geometry.boundingSphere;
    made[w].forEach((x) => g.addGroup(...x));
    return g;
  };
  return { left: piece("left"), right: piece("right"), wall: piece("wall"), frame: frame(range, tone) };
}

/**
 * The bake left near-black corners on the door panels that smear into dark triangles. Lifts those towards
 * the doors' usual light, and returns that light.
 */
function evenOut(geometry: THREE.BufferGeometry, corners: number[], range: number) {
  const light = geometry.attributes.light;
  const all = [...new Set(corners)];
  const usual = [0, 1, 2].map((k) => all.map((i) => light.getComponent(i, k)).sort((a, b) => a - b)[Math.floor(all.length * 0.7)]);
  for (const i of all) for (let k = 0; k < 3; k++) light.setComponent(i, k, Math.max(light.getComponent(i, k), usual[k] * 0.93));
  return usual.map((x) => x * x * range);
}

/**
 * The frame around the opening. The baked one was never lit, or was left out, where the shut doors hid it;
 * this one covers it whole, in the same vertex format as the room.
 */
function frame(range: number, tone: number[]) {
  const s = { p: [] as number[], n: [] as number[], l: [] as number[], uv: [] as number[], idx: [] as number[] };
  /** A board from corner `o` along `u` and `v`; it faces u x v. The grain runs along `v`. */
  const pane = (o: number[], u: number[], v: number[], shade: number) => {
    const [lu, lv] = [Math.hypot(...u), Math.hypot(...v)];
    const [nu, nv] = [Math.max(1, Math.ceil(lu / 0.1)), Math.ceil(lv / 0.12)];
    const face = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]].map((x) => x / (lu * lv));
    const base = s.p.length / 3;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const at = [0, 1, 2].map((k) => o[k] + (u[k] * i) / nu + (v[k] * j) / nv);
      const foot = 0.6 + 0.4 * Math.min(1, at[1] / 0.5);
      s.p.push(AT.x + at[0], at[1], AT.z + at[2]);
      s.n.push(...face);
      s.l.push(...tone.map((c) => Math.sqrt((c * shade * foot) / range)), 1);
      s.uv.push((lv * j) / nv / 1.2, (lu * i) / nu / 1.2 + o[0] * 0.37);
      if (i < nu && j < nv) {
        const a = base + j * (nu + 1) + i;
        s.idx.push(a, a + 1, a + nu + 2, a, a + nu + 2, a + nu + 1);
      }
    }
  };
  const { inner, outer, under, over, front, back } = FRAME;
  const deep = front - back;
  for (const side of [-1, 1]) {
    pane([side < 0 ? -outer : inner, 0, front], [outer - inner, 0, 0], [0, over, 0], 0.8);
    pane(side < 0 ? [-inner, 0, front] : [inner, 0, back], [0, 0, side < 0 ? -deep : deep], [0, under, 0], 0.55);
    pane(side < 0 ? [-outer, 0, 0] : [outer, 0, front], [0, 0, side < 0 ? front : -front], [0, over, 0], 0.6);
  }
  pane([inner, under, front], [0, over - under, 0], [-2 * inner, 0, 0], 0.7);
  pane([inner, under, back], [0, 0, deep], [-2 * inner, 0, 0], 0.4);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(s.p.map((x) => (x + 6) / 12), 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(s.n, 3));
  g.setAttribute("light", new THREE.Float32BufferAttribute(s.l, 4));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(s.uv, 2));
  g.setIndex(s.idx);
  return g;
}

/** Puts a leaf at `k` of its swing, 0 shut to 1 wide open. Trimmed a little so it clears the frame all round. */
export function poseLeaf(m: THREE.Matrix4, side: -1 | 1, k: number) {
  const hinge = side * HALF * TRIM.x;
  m.makeTranslation(AT.x + hinge, TRIM.lift, AT.z).multiply(new THREE.Matrix4().makeRotationY(-side * WIDE * k));
  return m.multiply(new THREE.Matrix4().makeTranslation(-hinge, 0, 0)).multiply(new THREE.Matrix4().makeScale(TRIM.x, TRIM.y, 1)).multiply(new THREE.Matrix4().makeTranslation(-AT.x, 0, -AT.z));
}

/** Two leaves on their hinges, their frame, the wall behind them and the desert beyond. */
export function hangDoor(parts: ReturnType<typeof splitDoor>, materials: THREE.ShaderMaterial[], slots: string[], day: { value: number }) {
  const group = new THREE.Group();
  const gap = { value: 0 };
  const cut = materials.map((m) => {
    const copy = m.clone();
    // Same pictures and settings as the room, not copies of them.
    copy.uniforms = { ...m.uniforms, gap };
    copy.fragmentShader = `uniform float gap; ${m.fragmentShader.replace("void main(){", `void main(){ ${DOORWAY}`)}`;
    return copy;
  });
  const add = (g: THREE.BufferGeometry, m: THREE.Material | THREE.Material[]) => {
    const mesh = new THREE.Mesh(g, m);
    mesh.frustumCulled = false;
    mesh.matrixAutoUpdate = false;
    group.add(mesh);
    return mesh;
  };
  add(parts.wall, cut);
  const leaves = [add(parts.left, materials), add(parts.right, materials)];
  add(parts.frame, materials[slots.indexOf("wood")]);
  const outside = buildWasteland();
  outside.group.position.set(AT.x, 0, AT.z);
  group.add(outside.group);
  const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
  let open = 0;
  let move: { from: number; to: number; t: number; ms: number; done: () => void } | null = null;

  const pose = () => {
    leaves.forEach((leaf, i) => {
      const side = i ? 1 : -1;
      // The right leaf follows a moment behind the left one.
      const k = ease(Math.max(0, Math.min(1, open * 1.12 - i * 0.12)));
      poseLeaf(leaf.matrix, side, k);
      leaf.matrixWorldNeedsUpdate = true;
    });
    gap.value = open > 0 ? 1 : 0;
    day.value = ease(open);
  };
  pose();

  // The doorway, and as far into the room as the dust blows.
  const sill = new THREE.Box3(new THREE.Vector3(AT.x - 1, 0, AT.z - 0.1), new THREE.Vector3(AT.x + 1, 2.4, AT.z + 1.2));
  const frustum = new THREE.Frustum();
  const matrix = new THREE.Matrix4();
  outside.group.visible = false;

  return {
    group,
    /** The desert is only drawn while the doors are open and the doorway is in the picture. */
    watch(camera: THREE.Camera) {
      outside.group.visible = open > 0 && frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)).intersectsBox(sill);
    },
    /** Moves the leaves on by `dt` seconds. True while there is something to see moving. */
    live(dt: number, still: boolean) {
      // The dust keeps drifting for as long as the doors stand open.
      if (open > 0 && !still) outside.live(dt);
      if (!move) return open > 0 && !still;
      move.t = Math.min(1, move.t + (dt * 1000) / move.ms);
      open = move.from + (move.to - move.from) * move.t;
      pose();
      if (move.t < 1) return true;
      const { done } = move;
      move = null;
      done();
      return false;
    },
    swing(to: 0 | 1, ms: number) {
      return new Promise<void>((done) => {
        const mine = (move = { from: open, to, t: 0, ms: Math.max(1, ms), done });
        // A covered window draws no frames. The doors still have to get there.
        setTimeout(() => {
          if (move !== mine) return;
          move = null;
          open = to;
          pose();
          done();
        }, ms + 700);
      });
    },
    get open() { return open; },
    dispose() {
      [parts.left, parts.right, parts.wall, parts.frame].forEach((g) => g.dispose());
      cut.forEach((m) => m.dispose());
      outside.dispose();
    },
  };
}
