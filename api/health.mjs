import { handleError, noOptions, ok } from "./_lib/http.mjs";
import { hasRedis } from "./_lib/store.mjs";

export default async function handler(req, res) {
  try {
    if (noOptions(req, res, ["GET"])) return;
    ok(res, { ok: true, service: "TerraViva API", runtime: "Vercel Functions Node.js", storage: hasRedis() ? "upstash-redis" : "seed-read-only", panelAuth: Boolean(process.env.PANEL_TOKEN) });
  } catch (error) { handleError(res, error); }
}
