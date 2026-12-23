/** Splits the room into six parts, so what is behind you or beside you is not drawn. */
import * as THREE from "three";

const ZONES = 6;
/** Positions are stored as 0 to 1 across this many metres, centred on the middle of the room. */
const SPAN = 12;

interface Part { start: number; count: number; box: THREE.Box3 }

export function zone(geometry: THREE.BufferGeometry) {
  const pos = geometry.attributes.position.array as Uint16Array;
  const from = geometry.index!.array as Uint32Array;
  const sorted = new Uint32Array(from.length);
  const at = (i: number, axis: number) => (pos[i * 4 + axis] / 65535) * SPAN - SPAN / 2;
  const point = new THREE.Vector3();
  const groups = geometry.groups.map(({ start, count, materialIndex }) => {
    const lists: number[][] = Array.from({ length: ZONES }, () => []);
    for (let t = start; t < start + count; t += 3) {
      const x = (at(from[t], 0) + at(from[t + 1], 0) + at(from[t + 2], 0)) / 3;
      const z = (at(from[t], 2) + at(from[t + 1], 2) + at(from[t + 2], 2)) / 3;
      lists[(x < -2.4 ? 0 : x < 2.4 ? 2 : 4) + (z < -1.6 ? 0 : 1)].push(from[t], from[t + 1], from[t + 2]);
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
  const spare = groups.flatMap((g) => g.parts.slice(0, ZONES / 2).map(() => ({ start: 0, count: 0, materialIndex: g.materialIndex })));
  return (camera: THREE.Camera) => {
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const shown = geometry.groups;
    shown.length = 0;
    for (const { parts, materialIndex } of groups) {
      let run: (typeof spare)[number] | null = null;
      for (const part of parts) {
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
