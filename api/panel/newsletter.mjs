import { handleError, noOptions, ok, requirePanel } from "../_lib/http.mjs";
import { listPushed, requireRedis } from "../_lib/store.mjs";

export default async function handler(req, res) {
  try {
    if (noOptions(req, res, ["GET"])) return;
    requirePanel(req);
    await requireRedis();
    const subscribers = await listPushed("newsletter");
    ok(res, subscribers);
  } catch (error) { handleError(res, error); }
}
