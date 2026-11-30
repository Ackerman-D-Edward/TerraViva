import { badRequest, created, handleError, HttpError, json, ok, readJson } from "./_lib/http.mjs";
import { getArticles, getJson, getKpis, getProjects, getServices, getSite, getTeam, listPushed, pushJson, requireRedis, setArticles } from "./_lib/store.mjs";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SERVICES = ["Consultoria agrícola", "Engenharia rural", "Produção agrícola", "Estudos agrícolas", "Gestão de propriedades", "Agronegócio"];

function clean(value, max = 5000) { return typeof value === "string" ? value.trim().slice(0, max) : ""; }
function slugify(value) {
  return clean(value, 160).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || `artigo-${Date.now()}`;
}

function parseId(url) {
  const match = url.match(/\/articles\/([^\/]+)(\?.*)?$/);
  return match ? match[1] : null;
}

function parsePanelId(url) {
  const match = url.match(/\/panel\/articles\/([^\/]+)(\?.*)?$/);
  return match ? match[1] : null;
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", process.env.CORS_ORIGIN || "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PATCH,PUT,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type,Authorization,x-panel-token");
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }

  const url = new URL(req.url, `http://localhost`);
  const pathname = url.pathname;

  try {
    // ===== PUBLIC =====
    if (pathname === "/api/health") {
      const hasRedis = Boolean(process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL);
      return ok(res, { ok: true, service: "JMS-Agroconecta API", runtime: "Vercel Functions Node.js", storage: hasRedis ? "upstash-redis" : "seed-read-only", panelAuth: Boolean(process.env.PANEL_TOKEN) });
    }

    if (pathname === "/api/site") {
      const site = await getSite();
      return ok(res, site);
    }

    if (pathname === "/api/services") {
      const services = await getServices();
      return ok(res, services);
    }

    if (pathname === "/api/projects") {
      const projects = await getProjects();
      return ok(res, projects);
    }

    if (pathname === "/api/team") {
      const team = await getTeam();
      return ok(res, team);
    }

    if (pathname === "/api/articles") {
      const articles = await getArticles();
      const status = url.searchParams.get("status");
      return ok(res, status ? articles.filter((article) => article.status === status) : articles);
    }

    if (pathname.startsWith("/api/articles/")) {
      const slug = parseId(pathname);
      if (!slug) throw badRequest("Slug nao informado", { field: "slug" });
      const articles = await getArticles();
      const article = articles.find((item) => item.slug === slug || item.id === slug);
      if (!article) throw new HttpError(404, "Artigo nao encontrado");
      return ok(res, article);
    }

    // ===== PUBLIC WRITE =====
    if (pathname === "/api/contact" && req.method === "POST") {
      const body = await readJson(req);
      const nome = clean(body.nome, 160);
      const email = clean(body.email, 200);
      const telefone = clean(body.telefone, 80);
      const servico = clean(body.servico, 120);
      const consent = body.consent === true || body.consent === "on" || body.consent === "true";

      if (!nome) throw badRequest("NOME COMPLETO obrigatorio", { field: "nome" });
      if (!email || !EMAIL.test(email)) throw badRequest("EMAIL invalido", { field: "email" });
      if (!telefone) throw badRequest("TELEFONE / WHATSAPP obrigatorio", { field: "telefone" });
      if (!servico) throw badRequest("SERVICO PRETENDIDO obrigatorio", { field: "servico" });
      if (!SERVICES.includes(servico)) throw badRequest("SERVICO PRETENDIDO invalido", { field: "servico", allowed: SERVICES });
      if (!consent) throw badRequest("Consentimento obrigatorio", { field: "consent" });

      await requireRedis();
      const request = {
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        nome,
        empresa: clean(body.empresa, 160),
        email,
        telefone,
        servico,
        area: clean(body.area, 120),
        localizacao: clean(body.localizacao, 200),
        mensagem: clean(body.mensagem, 5000),
        consent,
        status: "novo",
      };
      await pushJson("contacts", request);
      return created(res, { ok: true, id: request.id });
    }

    if (pathname === "/api/newsletter" && req.method === "POST") {
      const body = await readJson(req);
      const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
      if (!email || !EMAIL.test(email)) throw badRequest("EMAIL invalido", { field: "email" });
      await requireRedis();
      const subscriber = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), email, status: "pendente", consent: true };
      await pushJson("newsletter", subscriber);
      return created(res, { ok: true, id: subscriber.id });
    }

    // ===== PANEL =====
    if (pathname.startsWith("/api/panel/")) {
      if (process.env.PANEL_TOKEN) {
        const auth = req.headers?.authorization || "";
        const headerToken = req.headers?.["x-panel-token"] || "";
        if (auth !== `Bearer ${process.env.PANEL_TOKEN}` && headerToken !== process.env.PANEL_TOKEN) {
          throw new HttpError(401, "PANEL_TOKEN em falta ou invalido");
        }
      }

      if (pathname === "/api/panel/articles" && req.method === "GET") {
        const articles = await getArticles();
        const status = url.searchParams.get("status");
        return ok(res, status ? articles.filter((article) => article.status === status) : articles);
      }

      if (pathname === "/api/panel/articles" && req.method === "POST") {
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
          date: clean(body.date || body.data, 40) || new Date().toLocaleDateString("pt-AO"),
          views: Number.isFinite(Number(body.views)) ? Number(body.views) : 0,
          readTime: clean(body.readTime, 60),
          excerpt: clean(body.excerpt || body.resumo, 1000),
          body: clean(body.body || body.conteudo, 50000),
        };
        const articles = await getArticles();
        articles.unshift(article);
        await setArticles(articles);
        return created(res, article);
      }

      if (pathname.startsWith("/api/panel/articles/") && (req.method === "GET" || req.method === "PATCH" || req.method === "PUT" || req.method === "DELETE")) {
        const id = parsePanelId(pathname);
        if (!id) throw badRequest("ID nao informado", { field: "id" });
        const articles = await getArticles();
        const index = articles.findIndex((article) => article.id === id || article.slug === id);
        if (index < 0) throw new HttpError(404, "Artigo nao encontrado");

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
      }

      if (pathname === "/api/panel/contacts" && req.method === "GET") {
        await requireRedis();
        const contacts = await listPushed("contacts");
        return ok(res, contacts);
      }

      if (pathname === "/api/panel/newsletter" && req.method === "GET") {
        await requireRedis();
        const subscribers = await listPushed("newsletter");
        return ok(res, subscribers);
      }

      if (pathname === "/api/panel/kpis" && req.method === "GET") {
        const [base, articles, contacts, newsletter] = await Promise.all([
          getKpis(),
          getArticles(),
          listPushed("contacts").catch(() => []),
          listPushed("newsletter").catch(() => []),
        ]);
        const published = articles.filter((article) => article.status === "Publicado").length;
        const drafts = articles.filter((article) => article.status === "Rascunho").length;
        const scheduled = articles.filter((article) => article.status === "Agendado").length;
        return ok(res, {
          ...base,
          articlesPublished: published,
          articlesDrafts: drafts,
          articlesScheduled: scheduled,
          consultationRequests: contacts.length,
          newsletterSubscribers: newsletter.length,
        });
      }
    }

    throw new HttpError(404, "Rota nao encontrada", { pathname });
  } catch (error) {
    if (error instanceof HttpError) {
      return json(res, error.status, { ok: false, error: error.message, details: error.details });
    }
    console.error(error);
    return json(res, 500, { ok: false, error: "Erro interno", details: process.env.NODE_ENV === "development" ? String(error) : undefined });
  }
}
