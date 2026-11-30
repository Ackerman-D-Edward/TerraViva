import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Redis } from "@upstash/redis";
import { HttpError } from "./http.mjs";

const root = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
const PREFIX = process.env.JMS_AGROCONECTA_REDIS_PREFIX || "jms-agroconecta";
let redis = null;

export function hasRedis() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  return Boolean(url && token);
}

export function getRedis() {
  if (!hasRedis()) return null;
  if (!redis) {
    redis = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN,
    });
  }
  return redis;
}

export async function readSeed(name) {
  const text = await readFile(join(root, "data", `${name}.json`), "utf8");
  return JSON.parse(text);
}

export async function getJson(name, seedName = name) {
  const db = getRedis();
  if (!db) return readSeed(seedName);
  const key = `${PREFIX}:${name}`;
  const value = await db.get(key);
  if (value == null) {
    const seed = await readSeed(seedName).catch(() => null);
    if (seed != null) await db.set(key, JSON.stringify(seed));
    return seed;
  }
  if (typeof value === "string") return JSON.parse(value);
  return value;
}

export async function setJson(name, value) {
  const db = getRedis();
  if (!db) throw new Error("Upstash Redis em falta");
  await db.set(`${PREFIX}:${name}`, JSON.stringify(value));
  return value;
}

export async function pushJson(name, value) {
  const db = getRedis();
  if (!db) throw new Error("Upstash Redis em falta");
  const item = JSON.stringify(value);
  await db.lpush(`${PREFIX}:${name}`, item);
  return value;
}

export async function listPushed(name) {
  const db = getRedis();
  if (!db) return [];
  const values = await db.lrange(`${PREFIX}:${name}`, 0, 200);
  return values.map((value) => typeof value === "string" ? JSON.parse(value) : value);
}

export async function requireRedis() {
  if (!hasRedis()) throw new HttpError(503, "Storage indisponivel: UPSTASH_REDIS_REST_URL/UPSTASH_REDIS_REST_TOKEN em falta");
  return getRedis();
}

export async function getSite() { return getJson("site", "site"); }
export async function getServices() { return getJson("services", "services"); }
export async function getProjects() { return getJson("projects", "projects"); }
export async function getTeam() { return getJson("team", "team"); }
export async function getArticles() { return getJson("articles", "articles"); }
export async function setArticles(articles) { return setJson("articles", articles); }
export async function getKpis() { return getJson("kpis", "kpis"); }
