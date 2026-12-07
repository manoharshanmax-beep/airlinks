import { sqlite } from "./db.js";
import { handle } from "./api.js";
import html from "../dist/client/index.html";
export default {
  async fetch(req, env) {
    const p = new URL(req.url).pathname;
    if (p.startsWith("/api/")) {
      const id = req.headers.get("oai-authenticated-user-id"),
        email = req.headers.get("oai-authenticated-user-email");
      return handle(req, {
        db: sqlite(env.DB),
        user: id && email ? { id, email, verified: true } : null,
        mode: "sites",
        env,
      });
    }
    if (env.ASSETS) {
      const r = await env.ASSETS.fetch(req);
      if (r.status !== 404) return r;
    }
    return /\.\w+$/.test(p)
      ? new Response("Unavailable", { status: 404 })
      : new Response(html, {
          headers: { "Content-Type": "text/html;charset=utf-8" },
        });
  },
};
