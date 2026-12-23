/**
 * Splits the room into six parts, so what is behind you or beside you is not drawn, and each part by which
 * stretch of the walk can see it, so what stands behind the furniture is not drawn either.
 */
import * as THREE from "three";
import { STRETCHES } from "./path";

const ZONES = 6;
/** Positions are stored as 0 to 1 across this many metres, centred on the middle of the room. */
const SPAN = 12;

/** What a vertex's flags say: seen from the first stretch only, from both, from the second only, from neither. In this order each stretch is one run. */
const LAYERS = [1, 3, 2, 0];
const USED = [[0, 2], [1, 3]];

interface Part { start: number; count: number; box: THREE.Box3 }

export function zone(geometry: THREE.BufferGeometry) {
  const pos = geometry.attributes.position.array as Uint16Array;
  const from = geometry.index!.array as Uint32Array;
  const sorted = new Uint32Array(from.length);
  const at = (i: number, axis: number) => (pos[i * 4 + axis] / 65535) * SPAN - SPAN / 2;
  const point = new THREE.Vector3();
  const groups = geometry.groups.map(({ start, count, materialIndex }) => {
    const lists: number[][] = Array.from({ length: ZONES * LAYERS.length }, () => []);
    for (let t = start; t < start + count; t += 3) {
      const x = (at(from[t], 0) + at(from[t + 1], 0) + at(from[t + 2], 0)) / 3;
      const z = (at(from[t], 2) + at(from[t + 1], 2) + at(from[t + 2], 2)) / 3;
      const flags = pos[from[t] * 4 + 3] & pos[from[t + 1] * 4 + 3] & pos[from[t + 2] * 4 + 3];
      lists[LAYERS.indexOf(flags) * ZONES + (x < -2.4 ? 0 : x < 2.4 ? 2 : 4) + (z < -1.6 ? 0 : 1)].push(from[t], from[t + 1], from[t + 2]);
    }
    let n = start;
    const parts = lists.map((list): Part => {
      const box = new THREE.Box3();
      for (const i of list) box.expandByPoint(point.set(at(i, 0), at(i, 1), at(i, 2)));
      sorted.set(list, n);
      n += list.length;
      return { start: n - list.length, count: list.length, box };
    });
    return { parts, materialIndex };
  });
  geometry.setIndex(new THREE.BufferAttribute(sorted, 1));

  const frustum = new THREE.Frustum();
  const matrix = new THREE.Matrix4();
  // One entry for every run of neighbouring parts, reused from frame to frame.
  const spare = groups.flatMap((g) => g.parts.slice(0, g.parts.length / 2).map(() => ({ start: 0, count: 0, materialIndex: g.materialIndex })));
  /** `along` is how far down the walk the camera is, or null when it stands somewhere else. */
  return (camera: THREE.Camera, along: number | null) => {
    const stretch = along === null ? -1 : STRETCHES.findIndex(([a, b]) => along >= a && along <= b);
    const [first, last] = stretch < 0 ? [0, LAYERS.length] : USED[stretch];
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const shown = geometry.groups;
    shown.length = 0;
    for (const { parts, materialIndex } of groups) {
      let run: (typeof spare)[number] | null = null;
      for (let i = first * ZONES; i < last * ZONES; i++) {
        const part = parts[i];
        if (!part.count) continue;
        if (!frustum.intersectsBox(part.box)) run = null;
        else if (run) run.count += part.count;
        else {
          run = spare[shown.length];
          run.start = part.start;
          run.count = part.count;
          run.materialIndex = materialIndex;
          shown.push(run);
        }
      }
    }
  };
}
