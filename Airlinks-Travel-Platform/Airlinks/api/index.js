import { createClient } from "@supabase/supabase-js";
import { postgres } from "../server/db.js";
import { handle } from "../server/api.js";
export const config = { runtime: "edge" };
export default async function handler(req) {
  const env = process.env;
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY)
    return Response.json(
      { error: "Configure the Supabase database." },
      { status: 503 },
    );
  const c = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    }),
    token = req.headers.get("authorization")?.replace(/^Bearer /, "");
  let user = null;
  if (token) {
    const r = await c.auth.getUser(token);
    if (!r.data.user)
      return Response.json({ error: "Please sign in again." }, { status: 401 });
    const u = r.data.user;
    user = { id: u.id, email: u.email, verified: !!u.email_confirmed_at };
  }
  const url = new URL(req.url),
    p = url.searchParams.get("route");
  if (p) url.pathname = "/api/" + p;
  return handle(new Request(url, req), {
    db: postgres(c),
    user,
    mode: "supabase",
    env,
  });
}
