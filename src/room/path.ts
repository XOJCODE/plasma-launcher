/** The walk the page takes through the room. One stop per section; everything between two stops is the way there. */
export type StopId = "room" | "store" | "radio" | "fuse" | "library" | "bench" | "door";

export interface Pose { x: number; y: number; z: number; yaw: number; pitch: number }
/** `right` and `up` slide the picture sideways without turning the head, so the sign beside it covers nothing. */
export interface View extends Pose { right: number; up: number }
interface Stop {
  id: StopId;
  wide: View;
  /** A tall window stands further back and sees the station above the sign. */
  tall: View;
  /** Eye against the station's screen, as in the launcher. */
  lean?: Pose;
  /** Where the way to the next stop bends, so nobody walks through the desk. */
  bend?: { x: number; z: number };
}

const EYE = 1.62;
const quarter = Math.PI / 2;

export const STOPS: Stop[] = [
  {
    id: "room",
    wide: { x: 0.35, y: EYE, z: 3.55, yaw: -0.05, pitch: -0.11, right: 0, up: 0.24 },
    tall: { x: -0.2, y: EYE, z: 3.7, yaw: -0.02, pitch: -0.12, right: 0, up: 0.42 },
  },
  {
    id: "store",
    wide: { x: -0.05, y: 1.46, z: 1.72, yaw: 0.02, pitch: -0.2, right: 0.34, up: 0 },
    tall: { x: 0, y: 1.5, z: 1.95, yaw: 0, pitch: -0.24, right: 0, up: 0.44 },
    lean: { x: -0.04, y: 1.2, z: 0.72, yaw: 0, pitch: -0.17 },
  },
  {
    id: "radio",
    wide: { x: -1.27, y: 1.36, z: 1.38, yaw: 0, pitch: -0.24, right: 0.34, up: 0 },
    tall: { x: -1.25, y: 1.4, z: 1.75, yaw: 0, pitch: -0.24, right: 0, up: 0.44 },
    lean: { x: -1.21, y: 1.02, z: 0.92, yaw: -0.13, pitch: -0.1 },
    bend: { x: -2.6, z: 1.75 },
  },
  {
    id: "fuse",
    wide: { x: -3.25, y: EYE, z: 1.25, yaw: -quarter, pitch: -0.02, right: 0.32, up: 0 },
    tall: { x: -3.0, y: EYE, z: 1.2, yaw: -quarter, pitch: -0.02, right: 0, up: 0.44 },
    lean: { x: -4.25, y: 1.58, z: 1.2, yaw: -quarter, pitch: 0 },
  },
  {
    id: "library",
    wide: { x: -2.75, y: 1.5, z: -1.75, yaw: -quarter, pitch: -0.12, right: 0.3, up: 0 },
    tall: { x: -2.6, y: 1.5, z: -1.7, yaw: -quarter, pitch: -0.12, right: 0, up: 0.4 },
    lean: { x: -4.05, y: 1.45, z: -1.7, yaw: -quarter, pitch: 0 },
    bend: { x: 0, z: -2.3 },
  },
  {
    id: "bench",
    wide: { x: 2.7, y: EYE, z: -1.35, yaw: quarter, pitch: -0.1, right: 0.3, up: 0 },
    tall: { x: 2.65, y: EYE, z: -1.2, yaw: quarter, pitch: -0.12, right: 0, up: 0.42 },
    lean: { x: 4.12, y: 1.26, z: -1.03, yaw: quarter, pitch: -0.17 },
  },
  {
    id: "door",
    wide: { x: -1.7, y: EYE, z: -2.35, yaw: 0, pitch: -0.02, right: 0.34, up: 0 },
    tall: { x: -1.7, y: EYE, z: -1.9, yaw: 0, pitch: -0.02, right: 0, up: 0.36 },
  },
];

/** The stretches of the walk that look across the whole room. Each has its own list of what can be seen from it. */
export const STRETCHES = [[0, 0.75], [0.75, 2.4]] as const;

const KEYS = ["x", "y", "z", "yaw", "pitch", "right", "up"] as const;

/** Writes the view at `along` (0 is the first stop, 1 the second) into `out`. */
export function viewAt(along: number, tall: boolean, out: View) {
  const i = Math.max(0, Math.min(STOPS.length - 2, Math.floor(along)));
  const k = Math.max(0, Math.min(1, along - i));
  const from = STOPS[i];
  const a = tall ? from.tall : from.wide;
  const b = tall ? STOPS[i + 1].tall : STOPS[i + 1].wide;
  for (const key of KEYS) out[key] = a[key] + (b[key] - a[key]) * k;
  if (from.bend) {
    const pull = 4 * k * (1 - k);
    out.x += pull * (from.bend.x - (a.x + b.x) / 2);
    out.z += pull * (from.bend.z - (a.z + b.z) / 2);
  }
  return out;
}

/** What stands where, for the labels in the first view: a point just above each thing. */
export const MARKS: { id: StopId; at: [number, number, number] }[] = [
  { id: "store", at: [0, 1.46, 0.3] },
  { id: "radio", at: [-1.25, 1.27, 0.3] },
  { id: "library", at: [-4.6, 1.72, -1.2] },
  { id: "bench", at: [4.4, 1.72, -1.7] },
  { id: "door", at: [-1.7, 1.85, -4.4] },
];
