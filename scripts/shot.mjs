import { chromium } from "playwright-core";
import path from "node:path";

const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const url = process.argv[2] || "http://127.0.0.1:8765/";
const outDir = process.argv[3] || "C:\\AI-WORKSPACE\\Projects\\PlasmaLauncherSite\\shots";
const browser = await chromium.launch({
  executablePath: EDGE,
  headless: true,
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--disable-gpu-sandbox"],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const errors = [];
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
page.on("pageerror", (e) => errors.push("PAGEERROR " + e.message));
await page.goto(url, { waitUntil: "networkidle", timeout: 45000 });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(2200);
const metrics = await page.evaluate(() => {
  const doc = document.documentElement;
  const secs = [...document.querySelectorAll("section")].map((s) => ({
    id: s.id || s.className, top: Math.round(s.getBoundingClientRect().top + window.scrollY), h: Math.round(s.getBoundingClientRect().height),
  }));
  return { scrollH: doc.scrollHeight, scrollW: doc.scrollWidth, clientW: doc.clientWidth, secs };
});
console.log(JSON.stringify(metrics));
await page.screenshot({ path: path.join(outDir, "desktop-full.png"), fullPage: true });
const secLoc = page.locator("main > section");
for (let i = 0; i < metrics.secs.length; i++) {
  const key = metrics.secs[i].id.replace(/[^a-z0-9]+/gi, "-");
  await secLoc.nth(i).screenshot({ path: path.join(outDir, `desktop-${key}.png`), animations: "disabled" });
}
// mobile
const mob = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
await mob.goto(url, { waitUntil: "networkidle", timeout: 45000 });
await mob.evaluate(() => document.fonts.ready);
await mob.waitForTimeout(1500);
const mm = await mob.evaluate(() => ({ scrollH: document.documentElement.scrollHeight, scrollW: document.documentElement.scrollWidth, clientW: document.documentElement.clientWidth }));
console.log("MOBILE", JSON.stringify(mm));
await mob.screenshot({ path: path.join(outDir, "mobile-full.png"), fullPage: true });
await mob.screenshot({ path: path.join(outDir, "mobile-hero.png") });
console.log("ERRORS", JSON.stringify(errors));
await browser.close();
