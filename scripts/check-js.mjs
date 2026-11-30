import { execFileSync } from "node:child_process";

const files = [
  "assets/js/app.js",
  "assets/js/api.js",
  "server.mjs",
  "api/index.mjs",
  "api/_lib/http.mjs",
  "api/_lib/store.mjs",
];

for (const file of files) {
  execFileSync(process.execPath, ["--check", file], { stdio: "inherit" });
}
