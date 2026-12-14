import catalog from "../src/data/catalog.json" with { type: "json" };
import { handle } from "./api.js";
import { rates, fare } from "../src/demo.js";

export async function demo(req) {
  const path = new URL(req.url).pathname;
  const reply = (data, status = 200, cookie) => Response.json(data, {
    status, headers: { "Cache-Control": "private, no-store", ...(cookie ? {"Set-Cookie":cookie} : {}) }
  });
  const email = "demo@airlinks.example";
  const id = req.headers.get("cookie")?.match(/(?:^|; *)al_demo=([a-f0-9-]{36})(?:;|$)/)?.[1];
  const user = id ? { id, email, verified:false } : null;
  // Public sandbox only. No access to Supabase, mail or administration.
  const db = { list: async () => [], save: async () => true, del: async () => {} };
  async function auth(action, body) {
    const logout = action === "logout";
    if (!logout && (action !== "login" || body.email !== email || body.password !== "Travel1234"))
      return reply({error:"Use the demo account shown above."},401);
    const cookie = "al_demo=" + (logout ? "" : crypto.randomUUID()) +
      "; Path=/; HttpOnly; SameSite=Lax; Max-Age=" + (logout ? 0 : 86400) +
      (req.url.startsWith("https:") ? "; Secure" : "");
    return reply({ok:true},200,cookie);
  }
  const result = await handle(req,{db,user,auth,mode:"demo"});
  if (!result.ok) return result;
  if (path === "/api/catalog") {
    const data = await result.json();
    for (const p of data.packages) {
      p.price = rates[p.id];
      p.currency = "INR";
    }
    return reply(data);
  }
  if (path === "/api/requests" && req.method === "POST") {
    const r = await result.json();
    if (r.kind === "Booking") {
      if (!r.adults || !rates[r.packageId] || !Number.isFinite(Date.parse(r.start)) ||
          new Date(r.start).toISOString().slice(0,10) !== r.start)
        return reply({error:"Check your departure date and traveller count."},400);
      const p = catalog.packages.find(p=>p.id===r.packageId);
      r.destination = p.destination;
      r.title = p.title;
      r.total = fare(p.id,r.adults,r.children);
      r.status = "Confirmed";
    }
    return reply({...r,demo:true},201);
  }
  return result;
}
