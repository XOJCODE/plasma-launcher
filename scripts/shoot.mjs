// Screenshots of every stop and section. node scripts/shoot.mjs <width> <height> <outdir> [calm|no3d] [url]
import { chromium } from "playwright-core";
import fs from "node:fs";
import { serve } from "./serve.mjs";
const [w, h, out, mode = "", given] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const site = given ? null : await serve();
const args = mode === "no3d" ? ["--disable-gpu", "--disable-3d-apis"] : ["--ignore-gpu-blocklist"];
const browser = await chromium.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: true, args });
const page = await browser.newPage({ viewport: { width: +w, height: +h }, reducedMotion: mode === "calm" ? "reduce" : "no-preference", hasTouch: +w < 800, isMobile: +w < 800 });
const said = [];
page.on("console", (m) => ["error", "warning"].includes(m.type()) && said.push(m.text().slice(0, 200)));
page.on("pageerror", (e) => said.push(String(e)));
page.on("response", (r) => r.status() >= 400 && said.push(`${r.status()} ${r.url()}`));
await page.goto(given ?? site.url);
await page.waitForFunction(() => ["live", "still"].includes(document.documentElement.dataset.room), null, { timeout: 30000 }).catch(() => {});
await page.waitForTimeout(900);
for (const id of ["top", "store", "radio", "fuse", "library", "bench", "pipboy", "trailer", "speed", "door", "end"]) {
  await page.evaluate((id) => {
    document.documentElement.style.scrollBehavior = "auto";
    if (id === "end") scrollTo(0, 1e6);
    else { const b = document.getElementById(id); scrollTo(0, b.getBoundingClientRect().top + scrollY + (b.offsetHeight > innerHeight ? 0 : (b.offsetHeight - innerHeight) / 2)); }
  }, id);
  await page.waitForTimeout(id === "door" ? 2600 : 1300);
  await page.screenshot({ path: `${out}/${id}.jpg`, type: "jpeg", quality: 85 });
}
console.log(w, mode, JSON.stringify(await page.evaluate(() => ({ room: document.documentElement.dataset.room, overflow: document.documentElement.scrollWidth - innerWidth, barWidth: innerWidth - document.documentElement.clientWidth, wide: [...document.querySelectorAll("main *, footer *, .bar *")].filter((e) => e.getBoundingClientRect().right > innerWidth + 1).map((e) => e.className || e.tagName).slice(0, 5), tall: document.body.scrollHeight, info: window.plasmaRoom?.info() }))), said);
await browser.close();
site?.close();
