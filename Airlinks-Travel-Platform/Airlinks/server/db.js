export const sqlite = (db) => ({
  async get(id) {
    const r = await db
      .prepare("select body from records where id=?")
      .bind(id)
      .first();
    return r && JSON.parse(r.body);
  },
  async list(kind, owner) {
    const q =
      owner === undefined
        ? db.prepare("select body from records where kind=?").bind(kind)
        : db
            .prepare("select body from records where kind=? and owner=?")
            .bind(kind, owner);
    return (await q.all()).results.map((r) => JSON.parse(r.body));
  },
  async save(id, kind, owner, obj, once = false) {
    const tail = once ? "do nothing" : "do update set body=excluded.body";
    const r = await db
      .prepare(
        "insert into records(id,kind,owner,body) values(?,?,?,?) on conflict(id) " +
          tail,
      )
      .bind(id, kind, owner, JSON.stringify(obj))
      .run();
    return !!r.meta.changes;
  },
  async del(id) {
    await db.prepare("delete from records where id=?").bind(id).run();
  },
});
export function postgres(client) {
  const table = () => client.from("records");
  function ok(r) {
    if (r.error) throw Error("Database unavailable");
    return r.data;
  }
  return {
    async get(id) {
      const r = ok(await table().select("body").eq("id", id).maybeSingle());
      return r && JSON.parse(r.body);
    },
    async list(kind, owner) {
      let result = [];
      for (let i = 0; ; i += 500) {
        let q = table().select("body").eq("kind", kind);
        if (owner !== undefined) q = q.eq("owner", owner);
        const rows = ok(await q.order("id").range(i, i + 499));
        result.push(...rows.map((r) => JSON.parse(r.body)));
        if (rows.length < 500) return result;
      }
    },
    async save(id, kind, owner, obj, once = false) {
      const row = { id, kind, owner, body: JSON.stringify(obj) };
      const r = once ? await table().insert(row) : await table().upsert(row);
      if (once && r.error?.code === "23505") return false;
      ok(r);
      return true;
    },
    async del(id) {
      ok(await table().delete().eq("id", id));
    },
  };
}
