import { chromium } from "playwright-core";
import path from "node:path";
import fs from "node:fs";
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const out = "C:\\AI-WORKSPACE\\Projects\\PlasmaLauncherSite\\shots\\viewer";
const browser = await chromium.launch({ executablePath: EDGE, headless: true, args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
page.on("pageerror", (e) => errors.push("PAGEERROR " + e.message));
await page.goto("http://127.0.0.1:8765/", { waitUntil: "networkidle", timeout: 45000 });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(900);
fs.mkdirSync(out, { recursive: true });
const viewer = page.locator(".viewer");
const tab = (name) => page.locator(".feat-tabs button", { hasText: name });
const snap = async (name) => { await viewer.screenshot({ path: path.join(out, name + ".png") }); };

await snap("v3-01-room");
await tab("Store terminal").click(); await page.waitForTimeout(300); await snap("v3-02-store");
await page.locator(".store-search input").fill("fallout"); await page.waitForTimeout(250); await snap("v3-03-store-search");
await page.locator(".plain-btn").click(); await page.waitForTimeout(200);
await page.locator(".store-tabs button", { hasText: "On sale" }).click(); await page.waitForTimeout(250); await snap("v3-04-store-sale");
await page.locator(".store-tabs button", { hasText: "Best match" }).click(); await page.waitForTimeout(200);
await page.locator(".store-row--item", { hasText: "Counter-Strike 2" }).click(); await page.waitForTimeout(300); await snap("v3-05-game");
await page.locator(".gallery-strip button").nth(1).click(); await page.waitForTimeout(250); await snap("v3-06-game-shot2");
await tab("Library").click(); await page.waitForTimeout(350); await snap("v3-07-library");
await page.locator(".book", { hasText: "Hades" }).click(); await page.waitForTimeout(300); await snap("v3-08-game-hades");
await tab("Test bench").click(); await page.waitForTimeout(250); await snap("v3-09-machine");
// verify all tabs render distinct panels and no errors
const tabs = ["Room", "Store terminal", "Game file", "Library", "Test bench"];
for (const t of tabs) { await tab(t).click(); await page.waitForTimeout(200); }
const view = await page.locator(".viewer").getAttribute("class");
console.log("classes:", view, "errors:", JSON.stringify(errors));
await browser.close();
