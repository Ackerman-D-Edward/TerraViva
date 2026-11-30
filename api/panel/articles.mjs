import { badRequest, created, handleError, noOptions, ok, readJson, requirePanel } from "../_lib/http.mjs";
import { getArticles, requireRedis, setArticles } from "../_lib/store.mjs";

function clean(value, max = 10000) { return typeof value === "string" ? value.trim().slice(0, max) : ""; }
function slugify(value) {
  return clean(value, 160).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || `artigo-${Date.now()}`;
}

export default async function handler(req, res) {
  try {
    if (noOptions(req, res, ["GET", "POST"])) return;
    requirePanel(req);
    const articles = await getArticles();

    if (req.method === "GET") {
      const status = req.query?.status;
      return ok(res, status ? articles.filter((article) => article.status === status) : articles);
    }

    await requireRedis();
    const body = await readJson(req);
    const title = clean(body.title || body.titulo, 240);
    if (!title) throw badRequest("TITULO obrigatorio", { field: "title" });
    const status = ["Publicado", "Rascunho", "Agendado"].includes(body.status || body.estado) ? (body.status || body.estado) : "Rascunho";
    const article = {
      id: crypto.randomUUID(),
      slug: clean(body.slug, 180) || slugify(title),
      title,
      category: clean(body.category || body.categoria, 120) || "Gestão agrícola",
      status,
      author: clean(body.author || body.autor, 160) || "Amélia Nhantumbo",
      date: clean(body.date || body.data, 40) || new Date().toLocaleDateString("pt-PT"),
      views: Number.isFinite(Number(body.views)) ? Number(body.views) : 0,
      readTime: clean(body.readTime, 60),
      excerpt: clean(body.excerpt || body.resumo, 1000),
      body: clean(body.body || body.conteudo, 50000),
    };
    articles.unshift(article);
    await setArticles(articles);
    created(res, article);
  } catch (error) { handleError(res, error); }
}
