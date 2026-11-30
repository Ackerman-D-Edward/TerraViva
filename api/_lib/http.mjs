export function setCors(res) {
  res.setHeader("Access-Control-Allow-Origin", process.env.CORS_ORIGIN || "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PATCH,PUT,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type,Authorization,x-panel-token");
  res.setHeader("Cache-Control", "no-store");
}

export async function readJson(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string" && req.body.trim()) {
    try { return JSON.parse(req.body); } catch { throw badRequest("JSON invalido"); }
  }
  return {};
}

export function json(res, status, body) {
  setCors(res);
  res.status(status).json(body);
}

export function ok(res, body = { ok: true }) { json(res, 200, body); }
export function created(res, body) { json(res, 201, body); }
export function badRequest(message = "Pedido invalido", details) { return new HttpError(400, message, details); }
export function unauthorized(message = "Nao autorizado") { return new HttpError(401, message); }
export function notFound(message = "Nao encontrado") { return new HttpError(404, message); }

export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function handleError(res, error) {
  if (error instanceof HttpError || (typeof error?.status === "number" && error.status >= 400 && error.status < 600)) {
    return json(res, error.status, { ok: false, error: error.message, details: error.details });
  }
  console.error(error);
  return json(res, 500, { ok: false, error: "Erro interno", details: process.env.NODE_ENV === "development" ? String(error) : undefined });
}

export function methodOnly(req, methods) {
  if (req.method === "OPTIONS") return true;
  if (!methods.includes(req.method)) throw new HttpError(405, "Metodo nao permitido", { allowed: methods });
  return false;
}

export function noOptions(req, res, methods) {
  if (methodOnly(req, methods)) {
    setCors(res);
    res.status(204).end();
    return true;
  }
  return false;
}

export function requirePanel(req) {
  const token = process.env.PANEL_TOKEN;
  if (!token) return;
  const auth = req.headers?.authorization || "";
  const headerToken = req.headers?.["x-panel-token"] || "";
  if (auth === `Bearer ${token}` || headerToken === token) return;
  throw unauthorized("PANEL_TOKEN em falta ou invalido");
}
