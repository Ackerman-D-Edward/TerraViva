import { handleError, noOptions, ok } from "./_lib/http.mjs";
import { getArticles } from "./_lib/store.mjs";

export default async function handler(req, res) {
  try {
    if (noOptions(req, res, ["GET"])) return;
    const articles = await getArticles();
    const status = req.query?.status;
    ok(res, status ? articles.filter((article) => article.status === status) : articles);
  } catch (error) { handleError(res, error); }
}
