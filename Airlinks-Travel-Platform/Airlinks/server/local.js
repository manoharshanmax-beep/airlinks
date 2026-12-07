import { DatabaseSync } from "node:sqlite";
import { mkdirSync, readFileSync } from "node:fs";
import {
  randomBytes,
  scryptSync,
  timingSafeEqual,
  createHash,
} from "node:crypto";
import { sqlite } from "./db.js";
import { handle } from "./api.js";
export function local(env = {}, filename = ".local/airlinks.sqlite") {
  mkdirSync(".local", { recursive: true });
  const raw = new DatabaseSync(filename);
  raw.exec(
    readFileSync(
      new URL("../drizzle/0000_airlinks.sql", import.meta.url),
      "utf8",
    )
      .replace("CREATE TABLE", "CREATE TABLE IF NOT EXISTS")
      .replace("CREATE INDEX", "CREATE INDEX IF NOT EXISTS"),
  );
  const db = sqlite({
    prepare: (s) => ({
      bind: (...p) => ({
        first: () => raw.prepare(s).get(...p),
        all: () => ({ results: raw.prepare(s).all(...p) }),
        run: () => ({ meta: raw.prepare(s).run(...p) }),
      }),
    }),
  });
  const hash = (s) => createHash("sha256").update(s).digest("hex");
  return async (req) => {
    const token =
        (req.headers.get("cookie") || "").match(
          /(?:^|;\s*)al_session=([a-f0-9]+)/,
        )?.[1] || "",
      sess = token && (await db.get("session:" + hash(token)));
    const user =
      sess && sess.until > Date.now()
        ? await db.get("account:" + sess.email)
        : null;
    const auth = async (action, v) => {
      const email = String(v.email || "")
          .trim()
          .toLowerCase(),
        pw = String(v.password || "");
      if (action === "logout") {
        if (token) await db.del("session:" + hash(token));
        return Response.json(
          { ok: true },
          {
            headers: {
              "set-cookie":
                "al_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0",
            },
          },
        );
      }
      if (
        !["login", "register"].includes(action) ||
        !/^\S+@\S+\.\S+$/.test(email) ||
        pw.length < 10 ||
        pw.length > 128
      )
        return Response.json(
          { error: "Enter a valid email and a 10–128 character password." },
          { status: 400 },
        );
      let a = await db.get("account:" + email);
      if (action === "register") {
        const salt = randomBytes(16).toString("hex");
        a = {
          email,
          id: crypto.randomUUID(),
          salt,
          digest: scryptSync(pw, salt, 64).toString("hex"),
        };
        if (!(await db.save("account:" + email, "account", "", a, true)))
          return Response.json(
            { error: "Account already registered." },
            { status: 409 },
          );
      } else if (
        !a ||
        !timingSafeEqual(
          scryptSync(pw, a.salt, 64),
          Buffer.from(a.digest, "hex"),
        )
      )
        return Response.json(
          { error: "Check your credentials." },
          { status: 401 },
        );
      const sid = randomBytes(32).toString("hex");
      await db.save("session:" + hash(sid), "session", a.id, {
        email,
        until: Date.now() + 604800000,
      });
      return Response.json(
        { ok: true },
        {
          headers: {
            "set-cookie":
              "al_session=" +
              sid +
              "; HttpOnly; SameSite=Lax; Path=/; Max-Age=604800",
          },
        },
      );
    };
    return handle(req, { db, user, auth, mode: "local", env });
  };
}
