// Real frame times while the page scrolls from top to bottom in a visible window. node scripts/pace.mjs [url]
import { chromium } from "playwright-core";
import { serve } from "./serve.mjs";
const site = process.argv[2] ? null : await serve();
const browser = await chromium.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: false, args: ["--start-maximized"] });
const page = await browser.newPage({ viewport: null });
await page.goto(process.argv[2] ?? site.url);

const t0 = Date.now();
await page.waitForFunction(() => document.documentElement.dataset.room === "live", null, { timeout: 60000 });
const ready = Date.now() - t0;
const r = await page.evaluate(async () => {
  document.documentElement.style.scrollBehavior = "auto";
  await new Promise((r) => setTimeout(r, 1500));
  const run = (secs) => new Promise((done) => {
    const ms = []; const end = document.body.scrollHeight - innerHeight; let t0 = 0, last = 0, tris = 0, calls = 0;
    const by = {};
    const f = (t) => {
      if (!t0) t0 = t; else { ms.push(t - last); if (t - last > 40) (by.slow ??= []).push([+plasmaRoom.info().along.toFixed(2), Math.round(t - last)]); const i = plasmaRoom.info(); tris = Math.max(tris, i.triangles); calls = Math.max(calls, i.calls); (by[Math.round(i.along)] ??= [i.triangles, i.calls]); }
      last = t;
      const k = (t - t0) / 1000 / secs;
      scrollTo(0, end * k);
      dispatchEvent(new PointerEvent("pointermove", { clientX: innerWidth * (0.5 + 0.4 * Math.sin(t / 700)), clientY: innerHeight / 2 }));
      if (k < 1) requestAnimationFrame(f); else { const s = [...ms].sort((a, b) => a - b); done({ frames: s.length, median: s[s.length >> 1], p95: s[Math.floor(s.length * 0.95)], p99: s[Math.floor(s.length * 0.99)], max: s.at(-1), over50: s.filter((x) => x > 50).length, fps: +(1000 * s.length / s.reduce((a, b) => a + b)).toFixed(1), tris, calls, by, dpr: plasmaRoom.info().dpr }); }
    };
    requestAnimationFrame(f);
  });
  const a = await run(14); scrollTo(0, 0); await new Promise((r) => setTimeout(r, 800));
  const b = await run(14); scrollTo(0, 0); await new Promise((r) => setTimeout(r, 1500));
  const d0 = plasmaRoom.info().draws; await new Promise((r) => setTimeout(r, 2000));
  const idle = plasmaRoom.info().draws - d0;
  document.querySelector("#speed").scrollIntoView(); await new Promise((r) => setTimeout(r, 1000));
  const d1 = plasmaRoom.info().draws; await new Promise((r) => setTimeout(r, 1000));
  return { size: [innerWidth, innerHeight, devicePixelRatio], a, b, idleDraws: idle, coveredDraws: plasmaRoom.info().draws - d1, info: plasmaRoom.info() };
});
console.log(JSON.stringify(r, ), "ready", ready);
await browser.close();
site?.close();
