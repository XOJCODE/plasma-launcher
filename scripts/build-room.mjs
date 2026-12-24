// Makes the page's copy of the launcher's 3D room: only the triangles the page can see, and smaller pictures.
// Run after the room or the walk (src/room/path.ts) changes: node scripts/build-room.mjs [path to the app's public/room]
import { chromium } from "playwright-core";
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import zlib from "node:zlib";

const root = path.resolve(import.meta.dirname, "..");
const from = path.resolve(process.argv[2] ?? path.join(root, "../SteamPulse/public/room"));
const to = path.join(root, "public/room");
const bin = fs.readFileSync(path.join(from, "room.bin"));
const js = (await build({ entryPoints: [path.join(root, "tools/cull.ts")], bundle: true, write: false, format: "iife" })).outputFiles[0].text;
const server = http.createServer((q, r) => r.end(q.url === "/room.bin" ? bin : q.url === "/cull.js" ? js : "<!doctype html><script src=/cull.js></script>")).listen(0, "127.0.0.1");
await new Promise((r) => server.once("listening", r));
const base = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: true });
const page = await browser.newPage();
page.on("pageerror", (e) => console.error(String(e)));
await page.goto(base);
const { total, kept, shown } = await page.evaluate(() => window.cull("/room.bin"));
await browser.close();
server.close();
const seen = Buffer.from(kept, "base64");
const stretch = shown.map((s) => Buffer.from(s, "base64"));
const has = (bits, t) => (bits[t >> 3] >> (t & 7)) & 1;

const size = bin.readUInt32LE(0);
const head = JSON.parse(bin.subarray(4, 4 + size).toString());
const n = head.points;
if (bin.length !== 4 + size + n * 28 + head.corners * 4) throw new Error("room.bin is laid out differently now: compare the app's src/world/unpack.ts");
const start = 4 + size;
const copy = bin.buffer.slice(bin.byteOffset + start, bin.byteOffset + bin.length);
const old = { pos: new Uint16Array(copy, 0, n * 4), nor: new Int8Array(copy, n * 8, n * 4), light: new Uint8Array(copy, n * 12, n * 4), /* n * 16 holds each lamp's share of the light, for switching lamps. The page has no switches. */ uv: new Float32Array(copy, n * 20, n * 2), idx: new Uint32Array(copy, n * 28, head.corners) };
const names = new Map();
// The spare fourth number of a position says which stretches of the walk (STRETCHES in path.ts) can see it.
const flags = new Map();
const order = [];
const steps = [];
const groups = [];
for (const g of head.groups) {
  const begun = steps.length;
  for (let t = g.start / 3; t < (g.start + g.count) / 3; t++) {
    if (!has(seen, t)) continue;
    const mask = has(stretch[0], t) | (has(stretch[1], t) << 1);
    for (let k = 0; k < 3; k++) {
      const v = old.idx[t * 3 + k];
      flags.set(v, (flags.get(v) ?? 0) | mask);
      if (!names.has(v)) { steps.push(0); names.set(v, order.length); order.push(v); }
      else steps.push(order.length - names.get(v));
    }
  }
  if (steps.length > begun) groups.push({ slot: g.slot, start: begun, count: steps.length - begun });
}
const m = order.length;
const pick = (src, wide, Kind, tidy = (x) => x) => { const out = new Kind(m * wide); order.forEach((v, i) => { for (let k = 0; k < wide; k++) out[i * wide + k] = tidy(src[v * wide + k], k); }); return Buffer.from(out.buffer); };
order.forEach((v) => { old.pos[v * 4 + 3] = flags.get(v); });
const positions = pick(old.pos, 4, Uint16Array);
let json = JSON.stringify({ points: m, corners: steps.length, range: head.range, groups });
while ((4 + json.length) % 4) json += " ";
const lead = Buffer.alloc(4);
lead.writeUInt32LE(json.length);
const raw = Buffer.concat([lead, Buffer.from(json), positions, pick(old.nor, 4, Int8Array), pick(old.light, 4, Uint8Array), pick(old.uv, 2, Float32Array, (x) => Math.round(x * 4096) / 4096), Buffer.from(Uint32Array.from(steps).buffer)]);
fs.mkdirSync(to, { recursive: true });
// Gzip under a neutral name, so no server unpacks it on the way.
fs.writeFileSync(path.join(to, "room.dat"), zlib.gzipSync(raw, { level: 9 }));
console.log(`triangles ${total} -> ${steps.length / 3}, points ${n} -> ${m}, ${bin.length} -> ${fs.statSync(path.join(to, "room.dat")).size} bytes`);

execFileSync("python", ["-c", `
import sys,glob,os
from PIL import Image
src,out=sys.argv[1:]
for f in glob.glob(out+'/*.webp'): os.remove(f)
for f in glob.glob(src+'/*.webp'):
    slot=os.path.basename(f)[:-5]
    if slot=='nuka-label' or slot.startswith('show-') and slot not in ('show-fallout','show-fallout-4','show-76-pets'): continue
    im=Image.open(f).convert('RGB')
    side={'atlas':2048,'posters':1024,'wood':1024,'grain':256}.get(slot,512)
    im.resize((side,side),Image.LANCZOS).save(out+'/'+slot+'.webp',quality=78 if slot=='atlas' else 74,method=6)
print('pictures',sum(os.path.getsize(f) for f in glob.glob(out+'/*.webp')),'bytes')
`, from, to], { stdio: "inherit" });
