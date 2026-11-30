import { handleError, noOptions, ok } from "./_lib/http.mjs";
import { getServices } from "./_lib/store.mjs";

export default async function handler(req, res) {
  try {
    if (noOptions(req, res, ["GET"])) return;
    ok(res, await getServices());
  } catch (error) { handleError(res, error); }
}
