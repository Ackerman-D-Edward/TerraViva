import { badRequest, created, handleError, noOptions, readJson } from "./_lib/http.mjs";
import { pushJson, requireRedis } from "./_lib/store.mjs";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default async function handler(req, res) {
  try {
    if (noOptions(req, res, ["POST"])) return;
    const body = await readJson(req);
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    if (!email || !EMAIL.test(email)) throw badRequest("EMAIL invalido", { field: "email" });
    await requireRedis();
    const subscriber = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), email, status: "pendente", consent: true };
    await pushJson("newsletter", subscriber);
    created(res, { ok: true, id: subscriber.id });
  } catch (error) { handleError(res, error); }
}
