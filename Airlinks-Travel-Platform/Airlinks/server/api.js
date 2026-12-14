import {validOffer} from "./fares.js";
import seed from "../src/data/catalog.json" with { type: "json" };
import {quote} from "../src/custom.js";
import {journey} from "../src/journeys.js";
export const types = [
  "destinations",
  "packages",
  "offers",
  "testimonials",
  "banners",
  "content",
];
const reply = (v, s = 200) =>
  Response.json(v, { status: s, headers: { "Cache-Control": "no-store" } });
const fail = (s, m) => {
  throw Object.assign(new Error(m), { status: s });
};
const validId = (s) =>
  typeof s === "string" && /^[a-z0-9][a-z0-9-]{0,99}$/.test(s);
const tidy = (v, n = 400) =>
  typeof v === "string" ? v.trim().slice(0, n) : "";
const img = (s) =>
  typeof s === "string" && /^(https:\/\/|\/media\/|\/api\/image\/)/.test(s)
    ? s
    : "";
const list = (a) =>
  Array.isArray(a)
    ? a
        .slice(0, 100)
        .map((s) => tidy(s, 2000))
        .filter(Boolean)
    : [];
async function parse(req, limit = 50000) {
  const r = await req.text();
  if (r.length > limit) fail(413, "Request is too large.");
  try {
    return JSON.parse(r);
  } catch {
    fail(400, "Invalid request.");
  }
}
export async function catalogue(db) {
  return Object.fromEntries(
    await Promise.all(
      types.map(async (k) => {
        const m = new Map((seed[k] || []).map((i) => [i.id, i]));
        for (const r of await db.list(k)) {
          if (r.deleted) m.delete(r.id);
          else m.set(r.id, r);
        }
        return [k, [...m.values()]];
      }),
    ),
  );
}
function clean(k, id, v) {
  const title = tidy(v.title || v.name);
  if (!title) fail(400, "A title is required.");
  const r = { id, title, name: title, description: tidy(v.description, 5000) };
  for (const f of [
    "country",
    "region",
    "style",
    "destination",
    "destinationId",
    "transport",
    "accommodation",
    "subtitle",
    "author",
    "until",
  ])
    r[f] = tidy(v[f], 1200);
  r.image = img(v.image);
  r.travelType = v.travelType === "Domestic" ? "Domestic" : "International";
  if (k === "destinations") {
    for (const [f, max] of [
      ["lat", 90],
      ["lng", 180],
    ]) {
      r[f] = Number(v[f]);
      if (
        v[f] == null ||
        v[f] === "" ||
        !Number.isFinite(r[f]) ||
        Math.abs(r[f]) > max
      )
        fail(400, "Enter valid coordinates.");
    }
  }
  if (k === "packages") {
    if (!validId(r.destinationId)) fail(400, "Choose a destination.");
    for (const f of ["price", "days", "nights"]) {
      r[f] = v[f] === "" || v[f] == null ? null : Number(v[f]);
      if (r[f] !== null && (!Number.isFinite(r[f]) || r[f] < 0))
        fail(400, "Invalid " + f);
    }
    r.currency = ["USD", "INR", "EUR", "GBP"].includes(v.currency)
      ? v.currency
      : "USD";
    for (const f of [
      "itinerary",
      "inclusions",
      "exclusions",
      "sightseeing",
      "availableDates",
    ])
      r[f] = list(v[f]);
    r.images = list(v.images).map(img).filter(Boolean);
  }
  return r;
}
export async function handle(req, { db, user, mode, env = {}, auth }) {
  try {
    const u = new URL(req.url),
      [k, a, id] = u.pathname.replace(/^\/api\//, "").split("/"),
      method = req.method,
      write = method !== "GET";
    if (
      write &&
      req.headers.has("origin") &&
      req.headers.get("origin") !== u.origin
    )
      fail(403, "Origin mismatch.");
    let admin =
      !!user &&
      ((user.verified === true &&
        (env.ADMIN_EMAILS || "")
          .toLowerCase()
          .split(",")
          .map((s) => s.trim())
          .includes(user.email.toLowerCase())) ||
        (mode === "local" && env.LOCAL_ADMIN_USER_ID === user.id));
    if (user && mode === "sites" && !admin)
      admin = (await db.get("admin:owner"))?.owner === user.id;
    if (k === "session")
      return reply({
        mode,
        fareSearch: typeof process !== "undefined" && !!process.env.SERPAPI_KEY,
        user: user ? { id: user.id, email: user.email, admin } : null,
        whatsapp: /^[1-9]\d{7,14}$/.test(env.BUSINESS_WHATSAPP || "")
          ? env.BUSINESS_WHATSAPP
          : null,
      });
    if (k === "auth" && auth && method === "POST")
      return await auth(a, await parse(req, 5000));
    if (k === "catalog" && !write) return reply(await catalogue(db));
    if (k === "image" && !write) {
      const im = await db.get("image:" + a);
      if (!im) fail(404, "Image unavailable.");
      return new Response(
        Uint8Array.from(atob(im.data), (c) => c.charCodeAt(0)),
        {
          headers: {
            "Content-Type": im.type,
            "X-Content-Type-Options": "nosniff",
            "Cache-Control": "public,max-age=31536000,immutable",
          },
        },
      );
    }
    if (!user) fail(401, "Sign in to continue.");
    if (k === "claim" && mode === "sites" && method === "POST") {
      const { code } = await parse(req, 1000);
      if (!env.ADMIN_SETUP_CODE || code !== env.ADMIN_SETUP_CODE)
        fail(403, "Invalid setup invitation.");
      const ok = await db.save(
        "admin:owner",
        "role",
        user.id,
        { owner: user.id },
        true,
      );
      if (!ok) fail(409, "The administrator invitation has been used.");
      return reply({ ok: true });
    }
    if (k === "saved") {
      if (!write)
        return reply((await db.list("saved", user.id)).map((x) => x.id));
      if (!validId(a)) fail(400, "Invalid destination.");
      const key = "saved:" + user.id + ":" + a;
      if (method === "PUT") await db.save(key, "saved", user.id, { id: a });
      else if (method === "DELETE") await db.del(key);
      else fail(405, "Unsupported method.");
      return reply({ ok: true });
    }
    if (k === "requests") {
      if (!write) return reply(await db.list("requests", user.id));
      if (method !== "POST") fail(405, "Unsupported method.");
      const v = await parse(req, 20000),
        d = {};
      for (const f of [
        "name",
        "email",
        "departure",
        "destination",
        "start",
        "end",
        "adults",
        "children",
        "budget",
        "hotel",
        "transport",
        "activities",
        "requirements",
        "packageId",
      ])
        d[f] = tidy(String(v[f] ?? ""), f === "requirements" ? 2500 : 300);
      if (
        ![
          "Trip planner",
          "Custom booking",
          "Flight",
          "Hotel",
          "Visa",
          "General",
          "Booking",
          "Package",
        ].includes(v.kind) ||
        !d.name ||
        !/^\S+@\S+\.\S+$/.test(d.email) ||
        !validId(v.key)
      )
        fail(400, "Check your contact details.");
      if (!["Visa", "General"].includes(v.kind) && !d.destination)
        fail(400, "Enter a destination.");
      const today = new Date().toISOString().slice(0, 10);
      for (const f of ["start", "end"])
        if (d[f] && (!/^\d{4}-\d{2}-\d{2}$/.test(d[f]) || d[f] < today))
          fail(400, "Choose a current or future date.");
      if (d.end && d.start && d.end < d.start)
        fail(400, "Return must follow departure.");
      if (
        (d.adults &&
          (!/^\d+$/.test(d.adults) || +d.adults < 1 || +d.adults > 99)) ||
        (d.children && (!/^\d+$/.test(d.children) || +d.children > 99))
      )
        fail(400, "Check traveller counts.");
      if (v.kind === "Booking") {
        const p = (await catalogue(db)).packages.find(
          (x) => x.id === d.packageId,
        );
        if (
          !p ||
          !d.start ||
          (p.availableDates?.length && !p.availableDates.includes(d.start))
        )
          fail(400, "Check the selected package and travel date.");
        const plan=journey(p.id,d.start);
        if(plan){
          d.plan=plan;
          d.destination=p.destination;
          d.departure=plan.origin;
          d.end=plan.end;
          d.hotel=plan.legs.map(l=>l.hotel).join(" · ");
          d.transport=p.transport;
        }
      }
      if(v.kind==="Custom booking"){
        const options={...v.options,destination:d.destination,departure:d.departure,start:d.start,end:d.end,adults:d.adults,children:d.children};
        if(options.flight && options.offer && !await validOffer(options,process.env.SERPAPI_KEY)) fail(400,"Fare expired or changed. Check fares again.");
        const q=quote(options);
        if(q.error) fail(400,q.error);
        d.title="Custom trip · "+d.destination;
        if(!options.flight) d.departure="";
        if(!options.flight || options.route!=="Round trip") d.end="";
        d.items=q.items;
        if(options.hotel) d.hotel=options.arrival+" → "+options.checkout;
        d.requirements=d.items.map(([service,detail])=>service+" · "+detail).join(" / ");
        if(mode==="demo") Object.assign(d,{total:q.total,demo:true});
      }
      const key = "req:" + user.id + ":" + v.key,
        r = {
          ...d,
          key,
          id: "AL-" + crypto.randomUUID().slice(0, 8).toUpperCase(),
          owner: user.id,
          kind: v.kind,
          status: d.demo ? "Confirmed" : "Received",
          created: new Date().toISOString(),
        };
      if (!(await db.save(key, "requests", user.id, r, true)))
        return reply(await db.get(key));
      if (env.RESEND_API_KEY && env.MAIL_FROM && env.ENQUIRY_INBOX) {
        try {
          const res = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
              Authorization: "Bearer " + env.RESEND_API_KEY,
              "Content-Type": "application/json",
              "Idempotency-Key": r.id,
            },
            body: JSON.stringify({
              from: env.MAIL_FROM,
              to: [env.ENQUIRY_INBOX],
              reply_to: r.email,
              subject: "Airlinks enquiry " + r.id,
              text: Object.entries(d)
                .map(([k, v]) => k + " — " + v)
                .join("\n"),
            }),
          });
          r.notification = res.ok ? "Sent" : "Delivery failed";
        } catch {
          r.notification = "Delivery failed";
        }
      }
      return reply(r, 201);
    }
    if (k !== "admin") fail(404, "Unknown endpoint.");
    if (!admin) fail(403, "Administrator access required.");
    if (a === "requests") {
      if (!write) return reply(await db.list("requests"));
      if (method === "PATCH") {
        const v = await parse(req);
        if (
          !v.key?.startsWith("req:") ||
          ![
            "Received",
            "In review",
            "Quoted",
            "Confirmed",
            "Cancelled",
            "Closed",
          ].includes(v.status)
        )
          fail(400, "Invalid update.");
        const r = await db.get(v.key);
        if (!r) fail(404, "Request unavailable.");
        await db.save(v.key, "requests", r.owner, { ...r, status: v.status });
        return reply({ ok: true });
      }
    }
    if (a === "image" && method === "POST") {
      const v = await parse(req, 900000),
        prefix = {
          "image/jpeg": "/9j/",
          "image/png": "iVBORw0KGgo",
          "image/webp": "UklGR",
        }[v.type];
      if (
        !prefix ||
        !v.data?.startsWith(prefix) ||
        !/^[A-Za-z0-9+/]+=*$/.test(v.data)
      )
        fail(400, "Choose a JPEG, PNG or WebP under 650 KB.");
      const id = crypto.randomUUID();
      await db.save("image:" + id, "image", user.id, {
        type: v.type,
        data: v.data,
      });
      return reply({ url: "/api/image/" + id });
    }
    if (
      types.includes(a) &&
      validId(id) &&
      ["PUT", "DELETE"].includes(method)
    ) {
      const r =
        method === "PUT"
          ? clean(a, id, await parse(req))
          : { id, deleted: true };
      await db.save(a + ":" + id, a, "", r);
      return reply(r);
    }
    fail(404, "Unknown endpoint.");
  } catch (e) {
    return reply(
      {
        error: e.status ? e.message : "Service unavailable. Please try again.",
      },
      e.status || 503,
    );
  }
}
