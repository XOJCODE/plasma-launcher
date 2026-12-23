import { chromium } from "playwright-core";
import path from "node:path";
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const out = process.argv[2] || "shots-v5";
const browser = await chromium.launch({ executablePath: EDGE, headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
page.on("pageerror", (e) => errors.push("PAGEERROR " + e.message));
await page.goto("http://127.0.0.1:8765/", { waitUntil: "networkidle", timeout: 45000 });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(800);
await page.screenshot({ path: path.join(out, "qa-hero.png") });
for (const id of ["trailer", "app", "features", "download"]) {
  await page.evaluate((sel) => document.querySelector(sel)?.scrollIntoView({ block: "start" }), "#" + id);
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(out, `qa-${id}.png`) });
}
// tab click + lightbox
await page.evaluate(() => document.querySelector("#app")?.scrollIntoView({ block: "start" }));
await page.waitForTimeout(300);
await page.locator(".feat-tabs button", { hasText: "Radio" }).click();
await page.waitForTimeout(500);
await page.screenshot({ path: path.join(out, "qa-app-radio-tab.png") });
await page.locator(".feat-zoom").click();
await page.waitForTimeout(300);
const lbVisible = await page.locator(".lightbox").isVisible();
await page.screenshot({ path: path.join(out, "qa-lightbox.png") });
await page.keyboard.press("Escape");
await page.waitForTimeout(250);
const lbClosed = (await page.locator(".lightbox").count()) === 0;
// video element check
const vid = await page.evaluate(() => { const v = document.querySelector("video"); return v ? { readyState: v.readyState, src: v.currentSrc, dur: v.duration } : null; });
console.log(JSON.stringify({ lbVisible, lbClosed, vid, errors }));
await browser.close();
