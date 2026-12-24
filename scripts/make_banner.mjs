// Renders the GitHub README banner (docs/media/banner.png) and Open Graph share card (public/share.jpg)
// using the real room screenshot and the project's type pairing. Run: node scripts/make_banner.mjs
import { chromium } from "playwright-core";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const edge = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const dataUrl = (p, mime) => `data:${mime};base64,${fs.readFileSync(path.join(root, p)).toString("base64")}`;
const room = dataUrl("docs/media/shot-room.png", "image/png");
const store = dataUrl("docs/media/shot-store.png", "image/png");
const logo = dataUrl("public/apple-touch-icon.png", "image/png");

const fontLink = `<link href="https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@700;800;900&family=IBM+Plex+Mono:wght@400;500;600&display=swap" rel="stylesheet">`;

function htmlBanner() {
  return `<!doctype html><html><head><meta charset="utf-8">${fontLink}<style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{width:1280px;height:440px;overflow:hidden;background:#090806;color:#f4ead4;font-family:'IBM Plex Mono',monospace}
    .wrap{position:relative;width:100%;height:100%;overflow:hidden}
    .bg{position:absolute;inset:0;background:url('${room}') center 40%/cover no-repeat;transform:scale(1.02)}
    .shade{position:absolute;inset:0;background:linear-gradient(90deg,rgba(7,6,4,.96) 0%,rgba(7,6,4,.92) 36%,rgba(7,6,4,.62) 58%,rgba(7,6,4,.12) 100%)}
    .grain{position:absolute;inset:0;background:radial-gradient(ellipse at 18% 30%,rgba(255,179,71,.16),transparent 55%)}
    .inner{position:relative;height:100%;padding:44px 60px;display:flex;flex-direction:column;justify-content:center;max-width:780px}
    .eyebrow{display:flex;align-items:center;gap:14px;color:#ffb347;font-size:14px;letter-spacing:.22em;font-weight:600;text-transform:uppercase}
    .eyebrow img{width:44px;height:44px;border-radius:6px;filter:drop-shadow(0 0 10px rgba(255,179,71,.35))}
    h1{font-family:'Big Shoulders Display',sans-serif;font-weight:900;font-size:118px;line-height:.88;letter-spacing:.015em;margin:16px 0 10px;text-shadow:0 3px 0 rgba(0,0,0,.5)}
    p.sub{font-size:19px;line-height:1.45;color:#e6d9c0;max-width:620px}
    .chips{display:flex;flex-wrap:wrap;gap:7px;margin-top:20px}
    .chip{border:1px solid rgba(255,179,71,.45);background:rgba(9,8,6,.62);color:#f1e2c4;font-size:11px;letter-spacing:.12em;padding:5px 9px;text-transform:uppercase}
    .url{position:absolute;right:34px;bottom:26px;color:rgba(244,234,212,.72);font-size:12px;letter-spacing:.08em}
  </style></head><body><div class="wrap">
    <div class="bg"></div><div class="shade"></div><div class="grain"></div>
    <div class="inner">
      <div class="eyebrow"><img src="${logo}" alt=""> Steam catalog in a Fallout room</div>
      <h1>PLASMA LAUNCHER</h1>
      <p class="sub">Walk the office. Search the store. Check FPS for your PC. Press Tab for the Pip-Boy.</p>
      <div class="chips"><span class="chip">Free</span><span class="chip">Windows 10 / 11</span><span class="chip">v1.3.0</span><span class="chip">Pip-Boy 3000</span><span class="chip">Radio</span><span class="chip">In-app updates</span></div>
    </div>
    <div class="url">github.com/XOJCODE/plasma-launcher</div>
  </div></body></html>`;
}

function htmlOg() {
  return `<!doctype html><html><head><meta charset="utf-8">${fontLink}<style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{width:1200px;height:630px;overflow:hidden;background:#090806;color:#f4ead4;font-family:'IBM Plex Mono',monospace;position:relative}
    .bg{position:absolute;inset:0;background:url('${room}') center/cover no-repeat}
    .shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(7,6,4,.72) 0%,rgba(7,6,4,.86) 55%,rgba(7,6,4,.95) 100%)}
    .grain{position:absolute;inset:0;background:radial-gradient(ellipse at 20% 20%,rgba(255,179,71,.18),transparent 55%)}
    .inner{position:relative;height:100%;display:flex;flex-direction:column;justify-content:flex-end;padding:56px 64px}
    .eyebrow{display:flex;align-items:center;gap:14px;color:#ffb347;font-size:15px;letter-spacing:.22em;font-weight:600;text-transform:uppercase;margin-bottom:14px}
    .eyebrow img{width:50px;height:50px;border-radius:6px}
    h1{font-family:'Big Shoulders Display',sans-serif;font-weight:900;font-size:150px;line-height:.86;letter-spacing:.015em;text-shadow:0 4px 0 rgba(0,0,0,.5)}
    .bottom{display:flex;align-items:flex-end;justify-content:space-between;gap:24px;margin-top:18px}
    p.sub{font-size:21px;line-height:1.45;color:#e6d9c0;max-width:660px}
    .url{color:#ffb347;font-size:15px;letter-spacing:.06em;white-space:nowrap}
    .shot{position:absolute;right:54px;top:62px;width:300px;border:1px solid rgba(255,179,71,.4);box-shadow:0 18px 50px rgba(0,0,0,.6);transform:rotate(1.6deg)}
  </style></head><body>
    <div class="bg"></div><div class="shade"></div><div class="grain"></div>
    <img class="shot" src="${store}" alt="">
    <div class="inner">
      <div class="eyebrow"><img src="${logo}" alt=""> Steam catalog in a Fallout room</div>
      <h1>PLASMA LAUNCHER</h1>
      <div class="bottom"><p class="sub">Walk the office. Search the store. Check FPS for your PC. Press Tab for the Pip-Boy.</p><div class="url">github.com/XOJCODE/plasma-launcher</div></div>
    </div>
  </body></html>`;
}

const browser = await chromium.launch({ executablePath: edge, headless: true, args: ["--force-device-scale-factor=1"] });
async function shot(html, w, h, out, type) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.setContent(html, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
  const opts = type === "png" ? { path: path.join(root, out), type: "png" } : { path: path.join(root, out), type: "jpeg", quality: 92 };
  await page.screenshot(opts);
  await page.close();
}
await shot(htmlBanner(), 1280, 440, "docs/media/banner.png", "png");
await shot(htmlOg(), 1200, 630, "public/share.jpg", "jpeg");
await browser.close();
console.log("wrote docs/media/banner.png and public/share.jpg");
