import { chromium } from "playwright-core";
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const out = "C:\\AI-WORKSPACE\\Projects\\PlasmaLauncherSite\\shots\\app-room-hi.png";
const browser = await chromium.launch({
  executablePath: EDGE,
  headless: true,
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--disable-gpu-sandbox"],
});
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
const errors = [];
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
page.on("pageerror", (e) => errors.push("PAGEERROR " + e.message));
await page.goto("http://127.0.0.1:5199/preview.html", { waitUntil: "networkidle", timeout: 30000 }).catch((e) => errors.push("goto " + e.message));
const res = await page.evaluate(async () => {
  try {
    const mod = await import("/src/world/stage.ts");
    document.body.innerHTML = "";
    document.body.style.margin = "0";
    const c = document.createElement("canvas");
    c.style.cssText = "width:1920px;height:1080px;display:block";
    document.body.appendChild(c);
    const s = await mod.openStage(c, "high", () => true, { aim() {}, use() {}, heading() {}, locked() {}, moved() {} });
    s.resize(1920, 1080);
    window.__s = s;
    return "ok";
  } catch (e) {
    return "ERR " + e.message;
  }
});
await page.waitForTimeout(2500);
console.log("stage:", res, "errors:", JSON.stringify(errors));
await page.screenshot({ path: out });
await browser.close();
