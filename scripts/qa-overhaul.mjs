import { chromium } from "playwright-core";
import path from "node:path";
import fs from "node:fs";

const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const out = path.resolve("design/qa-overhaul");
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: EDGE, headless: true });
const errors = [];
const report = {};
for (const [name, width, height] of [["desktop", 1440, 900], ["laptop", 1024, 768], ["tablet", 768, 1024], ["mobile", 390, 844]]) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  page.on("console", (m) => { if (m.type() === "error") errors.push(`${name}: ${m.text()}`); });
  page.on("pageerror", (e) => errors.push(`${name}: PAGEERROR ${e.message}`));
  await page.goto("http://127.0.0.1:8765/", { waitUntil: "networkidle", timeout: 45000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(700);
  const metrics = await page.evaluate(() => ({
    scrollW: document.documentElement.scrollWidth,
    clientW: document.documentElement.clientWidth,
    bodyH: document.body.scrollHeight,
    heroH: Math.round(document.querySelector(".hero")?.getBoundingClientRect().height || 0),
    sections: [...document.querySelectorAll("main > section")].map((s) => ({ id: s.id, h: Math.round(s.getBoundingClientRect().height) })),
  }));
  report[name] = metrics;
  await page.screenshot({ path: path.join(out, `${name}-hero.png`) });
  for (const id of ["room", "stations", "app", "trailer", "performance", "download"]) {
    await page.evaluate((sel) => document.querySelector(sel)?.scrollIntoView({ block: "start", behavior: "instant" }), "#" + id);
    await page.waitForTimeout(450);
    await page.screenshot({ path: path.join(out, `${name}-${id}.png`) });
  }
  if (name === "desktop") {
    await page.evaluate(() => document.querySelector("#app")?.scrollIntoView({ block: "start", behavior: "instant" }));
    await page.waitForTimeout(300);
    await page.locator(".feat-tabs button", { hasText: "Radio" }).click();
    await page.waitForTimeout(350);
    await page.screenshot({ path: path.join(out, "desktop-app-radio.png") });
    await page.locator(".feat-zoom").click();
    await page.waitForTimeout(250);
    report.lightboxVisible = await page.locator(".lightbox").isVisible();
    await page.screenshot({ path: path.join(out, "desktop-lightbox.png") });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(200);
    report.lightboxClosed = (await page.locator(".lightbox").count()) === 0;
  }
  await page.close();
}
await browser.close();
report.errors = errors;
fs.writeFileSync(path.join(out, "report.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
