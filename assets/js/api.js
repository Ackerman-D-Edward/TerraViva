export function apiBase() {
  return document.querySelector("meta[name='api-base']")?.content || "";
}

function panelToken() {
  try { return localStorage.getItem("jms-agroconecta:panel-token") || ""; } catch { return ""; }
}

async function request(path, options = {}) {
  const headers = { Accept: "application/json", ...(options.headers || {}) };
  if (options.body !== undefined && !headers["Content-Type"]) headers["Content-Type"] = "application/json";
  const token = panelToken();
  if (path.startsWith("/api/panel/") && token && !headers.Authorization) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${apiBase()}${path}`, { ...options, headers });
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) throw new Error(data?.error || `HTTP ${response.status}`);
  return data;
}

export function apiGet(path, options = {}) { return request(path, { ...options, method: "GET" }); }
export function apiPost(path, body, options = {}) { return request(path, { ...options, method: "POST", body: JSON.stringify(body ?? {}) }); }
export function apiPatch(path, body, options = {}) { return request(path, { ...options, method: "PATCH", body: JSON.stringify(body ?? {}) }); }
export function apiDelete(path, options = {}) { return request(path, { ...options, method: "DELETE" }); }
