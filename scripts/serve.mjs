import fs from "node:fs";
import http from "node:http";
import path from "node:path";
const dist = path.resolve(process.env.DIST ?? path.join(import.meta.dirname, "../dist"));
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png", ".woff2": "font/woff2", ".mp4": "video/mp4", ".opus": "audio/ogg", ".ogg": "audio/ogg" };
/** Serves dist/ the way the live site does, under /plasma-launcher/. */
export async function serve(port = 0) {
  const server = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split("?")[0]).replace(/^\/plasma-launcher\//, "/");
    if (p === "/") p = "/index.html";
    const file = path.join(dist, p);
    if (!file.startsWith(dist) || !fs.existsSync(file)) return r.writeHead(404).end();
    const size = fs.statSync(file).size;
    const head = { "content-type": types[path.extname(file)] ?? "application/octet-stream", "accept-ranges": "bytes" };
    const m = /bytes=(\d+)-(\d*)/.exec(q.headers.range ?? "");
    if (!m) return r.writeHead(200, { ...head, "content-length": size }), fs.createReadStream(file).pipe(r);
    const a = +m[1], b = m[2] ? +m[2] : size - 1;
    r.writeHead(206, { ...head, "content-length": b - a + 1, "content-range": `bytes ${a}-${b}/${size}` });
    fs.createReadStream(file, { start: a, end: b }).pipe(r);
  }).listen(port, "127.0.0.1");
  await new Promise((ok) => server.once("listening", ok));
  return { url: `http://127.0.0.1:${server.address().port}/plasma-launcher/`, close: () => server.close() };
}
