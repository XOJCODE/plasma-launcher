import { chromium } from "playwright-core";
import path from "node:path";
import fs from "node:fs";
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const out = "C:\\AI-WORKSPACE\\Projects\\PlasmaLauncherSite\\shots\\viewer";
const browser = await chromium.launch({ executablePath: EDGE, headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
page.on("pageerror", (e) => errors.push("PAGEERROR " + e.message));
await page.goto("http://127.0.0.1:8765/", { waitUntil: "networkidle", timeout: 45000 });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(700);
fs.mkdirSync(out, { recursive: true });
const frame = page.locator(".feat-frame");
const tabs = ["Room", "Store terminal", "Game page", "Library", "Test bench", "Radio", "Fuse box"];
for (const t of tabs) {
  await page.locator(".feat-tabs button", { hasText: t }).click();
  await page.waitForTimeout(250);
  const loaded = await page.locator(".feat-frame img").evaluate((img) => img.complete && img.naturalWidth === 1366);
  console.log(t, "loaded:", loaded);
  if (t === "Room" || t === "Library") await frame.screenshot({ path: path.join(out, "v4-" + t.toLowerCase().replace(/ /g, "-") + ".png") });
}
const href = await page.locator("#download a.btn").getAttribute("href");
console.log("download href:", href, "errors:", JSON.stringify(errors));
await browser.close();
