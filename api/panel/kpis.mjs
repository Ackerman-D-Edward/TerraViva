import { handleError, noOptions, ok, requirePanel } from "../_lib/http.mjs";
import { getArticles, getKpis, listPushed } from "../_lib/store.mjs";

export default async function handler(req, res) {
  try {
    if (noOptions(req, res, ["GET"])) return;
    requirePanel(req);
    const [base, articles, contacts, newsletter] = await Promise.all([
      getKpis(),
      getArticles(),
      listPushed("contacts").catch(() => []),
      listPushed("newsletter").catch(() => []),
    ]);
    const published = articles.filter((article) => article.status === "Publicado").length;
    const drafts = articles.filter((article) => article.status === "Rascunho").length;
    const scheduled = articles.filter((article) => article.status === "Agendado").length;
    ok(res, {
      ...base,
      articlesPublished: published,
      articlesDrafts: drafts,
      articlesScheduled: scheduled,
      consultationRequests: contacts.length,
      newsletterSubscribers: newsletter.length,
    });
  } catch (error) { handleError(res, error); }
}
