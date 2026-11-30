import { handleError, noOptions, ok } from "./_lib/http.mjs";
import { getSite } from "./_lib/store.mjs";

export default async function handler(req, res) {
  try {
    if (noOptions(req, res, ["GET"])) return;
    ok(res, await getSite());
  } catch (error) { handleError(res, error); }
}
