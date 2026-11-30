import { execFileSync } from "node:child_process";

const files = [
  "assets/js/app.js",
  "assets/js/api.js",
  "server.mjs",
  "api/_lib/http.mjs",
  "api/_lib/store.mjs",
  "api/health.mjs",
  "api/site.mjs",
  "api/services.mjs",
  "api/projects.mjs",
  "api/team.mjs",
  "api/articles.mjs",
  "api/articles/[slug].mjs",
  "api/contact.mjs",
  "api/newsletter.mjs",
  "api/panel/articles.mjs",
  "api/panel/articles/[id].mjs",
  "api/panel/contacts.mjs",
  "api/panel/newsletter.mjs",
  "api/panel/kpis.mjs",
];

for (const file of files) {
  execFileSync(process.execPath, ["--check", file], { stdio: "inherit" });
}
