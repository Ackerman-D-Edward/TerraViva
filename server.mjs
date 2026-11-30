import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));
const apiRoot = join(root, "api");
const port = Number(process.env.PORT || 8124);

const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
};

function send(res, status, body) {
  if (typeof body === "string" || body instanceof Buffer) {
    res.statusCode = status;
    res.end(body);
    return;
  }
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(body));
}

function response(res) {
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (body) => { if (!res.headersSent) res.setHeader("Content-Type", "application/json; charset=utf-8"); res.end(JSON.stringify(body)); return res; };
  return res;
}

async function readBody(req) {
  if (req.method === "GET" || req.method === "HEAD") return {};
  let raw = "";
  for await (const chunk of req) raw += chunk;
  if (!raw) return {};
  try { return JSON.parse(raw); } catch { return raw; }
}

async function api(req, res, pathname) {
  const parts = pathname.replace(/^\/api\//, "").split("/").filter(Boolean).map(decodeURIComponent);
  let file = join(apiRoot, ...parts) + ".mjs";
  let params = {};
  try { await readFile(file); }
  catch {
    if (parts.length >= 1) {
      const dynamic = join(apiRoot, ...parts.slice(0, -1), `[${parts.length > 1 ? (parts[0] === "panel" && parts[1] === "articles" ? "id" : "slug") : "slug"}]`) + ".mjs";
      try { await readFile(dynamic); file = dynamic; params = { [parts.length > 1 ? (parts[0] === "panel" && parts[1] === "articles" ? "id" : "slug") : "slug"]: parts.at(-1) }; } catch { send(res, 404, { ok: false, error: "API nao encontrada" }); return; }
    } else { send(res, 404, { ok: false, error: "API nao encontrada" }); return; }
  }

  req.query = { ...Object.fromEntries(new URL(req.url, `http://localhost:${port}`).searchParams), ...params };
  req.body = await readBody(req);
  const mod = await import(`${new URL(`file:///${file.replaceAll("\\", "/")}`).href}?t=${Date.now()}`);
  await mod.default(req, response(res));
}

async function staticFile(res, pathname) {
  const safe = normalize(pathname === "/" ? "/index.html" : pathname).replace(/^([.][.][/\\])+/, "");
  const file = join(root, safe);
  if (!file.startsWith(root)) return send(res, 403, { ok: false, error: "Forbidden" });
  try {
    const body = await readFile(file);
    res.statusCode = 200;
    res.setHeader("Content-Type", mime[extname(file).toLowerCase()] || "application/octet-stream");
    res.end(body);
  } catch {
    send(res, 404, { ok: false, error: "Not found" });
  }
}

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://localhost:${port}`);
    if (url.pathname.startsWith("/api/")) return await api(req, res, url.pathname);
    return await staticFile(res, decodeURIComponent(url.pathname));
  } catch (error) {
    console.error(error);
    send(res, 500, { ok: false, error: "Erro interno", details: process.env.NODE_ENV === "development" ? String(error) : undefined });
  }
}).listen(port, () => console.log(`TerraViva http://127.0.0.1:${port}`));
