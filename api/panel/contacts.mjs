import { handleError, noOptions, ok, requirePanel } from "../_lib/http.mjs";
import { listPushed, requireRedis } from "../_lib/store.mjs";

export default async function handler(req, res) {
  try {
    if (noOptions(req, res, ["GET"])) return;
    requirePanel(req);
    await requireRedis();
    const contacts = await listPushed("contacts");
    ok(res, contacts);
  } catch (error) { handleError(res, error); }
}
