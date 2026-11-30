import { badRequest, handleError, noOptions, notFound, ok, readJson, requirePanel } from "../../_lib/http.mjs";
import { getArticles, requireRedis, setArticles } from "../../_lib/store.mjs";

function clean(value, max = 10000) { return typeof value === "string" ? value.trim().slice(0, max) : ""; }

export default async function handler(req, res) {
  try {
    if (noOptions(req, res, ["GET", "PATCH", "PUT", "DELETE"])) return;
    requirePanel(req);
    const id = req.query?.id;
    const articles = await getArticles();
    const index = articles.findIndex((article) => article.id === id || article.slug === id);
    if (index < 0) throw notFound("Artigo nao encontrado");

    if (req.method === "GET") return ok(res, articles[index]);
    await requireRedis();

    if (req.method === "DELETE") {
      articles.splice(index, 1);
      await setArticles(articles);
      return ok(res, { ok: true, id });
    }

    const body = await readJson(req);
    const current = articles[index];
    const title = body.title || body.titulo ? clean(body.title || body.titulo, 240) : current.title;
    if (!title) throw badRequest("TITULO obrigatorio", { field: "title" });
    const updated = {
      ...current,
      title,
      slug: clean(body.slug, 180) || current.slug,
      category: body.category || body.categoria ? clean(body.category || body.categoria, 120) : current.category,
      status: ["Publicado", "Rascunho", "Agendado"].includes(body.status || body.estado) ? (body.status || body.estado) : current.status,
      author: body.author || body.autor ? clean(body.author || body.autor, 160) : current.author,
      date: body.date || body.data ? clean(body.date || body.data, 40) : current.date,
      views: body.views === undefined ? current.views : Number(body.views) || 0,
      readTime: body.readTime === undefined ? current.readTime : clean(body.readTime, 60),
      excerpt: body.excerpt || body.resumo ? clean(body.excerpt || body.resumo, 1000) : current.excerpt,
      body: body.body || body.conteudo ? clean(body.body || body.conteudo, 50000) : current.body,
    };
    articles[index] = updated;
    await setArticles(articles);
    return ok(res, updated);
  } catch (error) { handleError(res, error); }
}
