import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = dirname(fileURLToPath(import.meta.url));

// Load .env.local into process.env — local backend credentials (git-ignored, never committed).
const envPath = path.join(ROOT, ".env.local");
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Za-z_][\w.-]*)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, "");
  }
}

// Run the REAL backend — api/contact.js, the exact function Vercel deploys — inside
// the dev/preview server. `npm run dev` on localhost therefore sends mail end-to-end:
// no third-party form service, same code path as production.
function contactApiPlugin() {
  const mw = (req, res, next) => {
    if (!req.url || !req.url.split("?")[0].startsWith("/api/contact")) return next();
    (async () => {
      let body = "";
      req.on("data", (c) => { body += c; });
      await new Promise((r) => req.on("end", r));
      let json;
      try { json = body ? JSON.parse(body) : undefined; } catch { json = body; }
      const shim = {
        statusCode: 200, _j: undefined,
        status(c) { this.statusCode = c; return this; },
        json(o) { this._j = o; return this; },
        setHeader() {},
      };
      const { default: handler } = await import(pathToFileURL(path.join(ROOT, "api/contact.js")).href);
      try {
        await handler({ method: req.method, headers: req.headers, body: json }, shim);
      } catch (e) {
        console.error("api/contact:", e && (e.stack || e.message || e));
      }
      const out = shim._j || { ok: false, error: "Server error" };
      res.statusCode = shim.statusCode;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify(out));
    })().catch((e) => {
      console.error("api/contact:", e && (e.stack || e.message || e));
      res.statusCode = 500;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ ok: false, error: "Server error" }));
    });
  };
  return {
    name: "contact-api-dev",
    configureServer(s) { s.middlewares.use(mw); },        // npm run dev
    configurePreviewServer(s) { s.middlewares.use(mw); }, // npm run preview
  };
}

export default defineConfig({
  plugins: [react(), contactApiPlugin()],
});
