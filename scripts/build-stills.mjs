// Draws the stills shown before, or instead of, the 3D room. Run after scripts/build-room.mjs: node scripts/build-stills.mjs
import { chromium } from "playwright-core";
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "..");
const out = path.join(root, "public/room/still");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "stills-"));
fs.mkdirSync(out, { recursive: true });
const js = (await build({ entryPoints: [path.join(root, "tools/stills.ts")], bundle: true, write: false, format: "iife" })).outputFiles[0].text;
const page0 = "<!doctype html><style>body{margin:0;background:#000}canvas{display:block}</style><canvas></canvas><script src=/s.js></script>";
const server = http.createServer((q, r) => r.end(q.url === "/s.js" ? js : q.url.startsWith("/room/") ? fs.readFileSync(path.join(root, "public", q.url)) : page0)).listen(0, "127.0.0.1");
await new Promise((r) => server.once("listening", r));
const browser = await chromium.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: true });
const page = await browser.newPage();
page.on("pageerror", (e) => console.error(String(e)));
await page.goto(`http://127.0.0.1:${server.address().port}/`);
const stops = ["room", "store", "radio", "fuse", "library", "bench", "door"];
for (const [end, w, h] of [["", 1600, 900], ["-tall", 720, 1280]]) {
  for (const [i, name] of stops.entries()) {
    await page.evaluate(([i, w, h]) => window.still(i, w, h), [i, w, h]);
    const data = await page.evaluate(() => document.querySelector("canvas").toDataURL("image/png"));
    fs.writeFileSync(path.join(tmp, `${name}${end}.png`), Buffer.from(data.split(",")[1], "base64"));
  }
}
await browser.close();
server.close();
execFileSync("python", ["-c", `
import sys,glob,os
from PIL import Image
a,b=sys.argv[1:]
for f in glob.glob(a+'/*.png'):
    n=os.path.basename(f)[:-4]; im=Image.open(f).convert('RGB'); im=im.resize((720,1280) if n.endswith('-tall') else (1600,900),Image.LANCZOS)
    im.save(b+'/'+n+'.webp',quality=76,method=6); print(n,os.path.getsize(b+'/'+n+'.webp')//1024,'KB')
`, tmp, out], { stdio: "inherit" });
fs.rmSync(tmp, { recursive: true });
