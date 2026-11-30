import { handleError, noOptions, notFound, ok } from "../_lib/http.mjs";
import { getArticles } from "../_lib/store.mjs";

export default async function handler(req, res) {
  try {
    if (noOptions(req, res, ["GET"])) return;
    const slug = req.query?.slug || req.query?.[0];
    const articles = await getArticles();
    const article = articles.find((item) => item.slug === slug || item.id === slug);
    if (!article) throw notFound("Artigo nao encontrado");
    ok(res, article);
  } catch (error) { handleError(res, error); }
}
