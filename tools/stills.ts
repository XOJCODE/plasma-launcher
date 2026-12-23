/** Draws one still of the room at a stop, for the poster and for visitors without 3D. */
import { openRoom } from "../src/room/scene";
declare global { interface Window { still(i: number, w: number, h: number): Promise<void> } }
let room: Awaited<ReturnType<typeof openRoom>> | null = null;
window.still = async (i, w, h) => {
  const c = document.querySelector("canvas")!;
  room ??= await openRoom(c, "/", new Map(), 1.5);
  room.door(i === 6);
  room.go(i, true);
  room.awake(true);
  room.resize(w, h);
  await new Promise((r) => setTimeout(r, 900));
};
