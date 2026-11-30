import { badRequest, created, handleError, noOptions, readJson } from "./_lib/http.mjs";
import { pushJson, requireRedis } from "./_lib/store.mjs";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SERVICES = ["Consultoria agrícola", "Engenharia rural", "Produção agrícola", "Estudos agrícolas", "Gestão de propriedades", "Agronegócio"];

function clean(value, max = 5000) { return typeof value === "string" ? value.trim().slice(0, max) : ""; }

export default async function handler(req, res) {
  try {
    if (noOptions(req, res, ["POST"])) return;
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
    created(res, { ok: true, id: request.id });
  } catch (error) { handleError(res, error); }
}
