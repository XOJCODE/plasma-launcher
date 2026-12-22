import { chromium } from "playwright-core";
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const out = process.argv[2] || "C:\\AI-WORKSPACE\\Projects\\PlasmaLauncherSite\\shots\\app-room-preview.png";
const url = process.argv[3] || "http://127.0.0.1:5199/preview.html";
const browser = await chromium.launch({
  executablePath: EDGE,
  headless: true,
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--disable-gpu-sandbox"],
});
const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 });
const errors = [];
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
page.on("pageerror", (e) => errors.push("PAGEERROR " + e.message));
await page.goto(url, { waitUntil: "networkidle", timeout: 30000 }).catch((e) => errors.push("goto " + e.message));
const ok = await page.waitForFunction("window.ready === 1", { timeout: 20000 }).then(() => true).catch(() => false);
await page.waitForTimeout(2500);
console.log("ready:", ok, "errors:", JSON.stringify(errors));
await page.screenshot({ path: out });
await browser.close();
