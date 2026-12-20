// Local verification server for the checked-in Vercel route rules, not a backend.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
const root = path.resolve(fileURLToPath(new URL("../dist/", import.meta.url)));
const { routes } = JSON.parse(await readFile(new URL("../vercel.json", import.meta.url), "utf8"));
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".xml": "application/xml", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".woff2": "font/woff2", ".webp": "image/webp", ".jpg": "image/jpeg", ".txt": "text/plain; charset=utf-8" };
async function file(res, pathname, status = 200) {
  let target = path.resolve(root, "." + decodeURIComponent(pathname));
  if (target !== root && !target.startsWith(root + path.sep)) return false;
  try { if ((await stat(target)).isDirectory()) target = path.join(target, "index.html"); const data = await readFile(target); res.writeHead(status, { "Content-Type": types[path.extname(target)] || "application/octet-stream" }); res.end(data); return true; } catch { return false; }
}
const server = createServer(async (req, res) => {
  try {
    const u = new URL(req.url, "http://localhost");
    // No forwarding to live systems in this verification server.
    if (u.pathname.startsWith("/api/")) { res.writeHead(503, { "Content-Type": "application/json" }); res.end('{"error":{"message":"Local verification server: API unavailable"}}'); return; }
    for (const rule of routes) {
      if (rule.has && !rule.has.every(condition => (condition.type === "query" && u.searchParams.has(condition.key)) || (condition.type === "host" && (req.headers.host || "").split(":")[0] === condition.value))) continue;
      if (rule.handle === "filesystem") { if (await file(res, u.pathname)) return; continue; }
      const re = new RegExp(`^${rule.src}$`);
      if (!re.test(u.pathname)) continue;
      for (const [k, v] of Object.entries(rule.headers || {})) res.setHeader(k, u.pathname.replace(re, v));
      if (rule.continue) continue;
      if (rule.status >= 300 && rule.status < 400) { if (u.search) res.setHeader("Location", res.getHeader("Location") + u.search); res.writeHead(rule.status); res.end(); return; }
      if (rule.dest?.startsWith("https:")) { res.writeHead(502); res.end("External forwarding disabled in local verification"); return; }
      if (rule.dest && await file(res, u.pathname.replace(re, rule.dest), rule.status)) return;
    }
    res.writeHead(404); res.end("Not found");
  } catch { res.writeHead(400); res.end("Bad request"); }
});
server.listen(Number(process.env.PORT || 5178), "0.0.0.0", () => console.log(`Built site ready on http://localhost:${process.env.PORT || 5178}`));
