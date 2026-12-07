import { test } from "node:test";
import assert from "node:assert/strict";
import { local } from "../server/local.js";
import { handle } from "../server/api.js";
test("customer account, request isolation, retry, admin publishing and booking status", async () => {
  const env = {},
    service = local(env, ":memory:");
  async function call(path, method = "GET", v, cookie = "") {
    const r = await service(
      new Request("http://localhost/api/" + path, {
        method,
        headers: { cookie },
        body: v ? JSON.stringify(v) : undefined,
      }),
    );
    return {
      status: r.status,
      body: await r.json(),
      cookie: r.headers.get("set-cookie")?.split(";")[0],
    };
  }
  const person = {
      email: "qa@airlinks.invalid",
      password: "development-only-password",
    },
    other = {
      email: "other@airlinks.invalid",
      password: "another-test-password",
    };
  assert.equal((await call("admin/requests")).status, 401);
  const one = await call("auth/register", "POST", person),
    two = await call("auth/register", "POST", other);
  assert.equal(one.status, 200);
  assert.equal(
    (
      await call("auth/login", "POST", {
        ...person,
        password: "incorrect-password",
      })
    ).status,
    401,
  );
  const user = (await call("session", "GET", null, one.cookie)).body.user;
  assert.ok(user.id);
  assert.equal(user.admin, false);
  assert.equal(
    (await call("admin/offers/test", "PUT", { title: "Test" }, one.cookie))
      .status,
    403,
  );
  const cat = (await call("catalog")).body,
    pack = cat.packages[0];
  assert.ok(cat.destinations.length >= 10);
  assert.ok(cat.packages.length >= 11);
  const payload = {
    key: crypto.randomUUID(),
    kind: "Booking",
    name: "QA test",
    email: person.email,
    destination: pack.destination,
    start: "2099-03-01",
    adults: "2",
    children: "0",
    packageId: pack.id,
  };
  const a = await call("requests", "POST", payload, one.cookie);
  assert.equal(a.status, 201);
  assert.equal(
    (await call("requests", "POST", payload, one.cookie)).body.id,
    a.body.id,
  );
  assert.equal(
    (await call("requests", "GET", null, two.cookie)).body.length,
    0,
  );
  await call("saved/bali", "PUT", null, one.cookie);
  assert.deepEqual((await call("saved", "GET", null, one.cookie)).body, [
    "bali",
  ]);
  env.LOCAL_ADMIN_USER_ID = (
    await call("session", "GET", null, two.cookie)
  ).body.user.id;
  assert.equal(
    (
      await call(
        "admin/requests",
        "PATCH",
        { key: a.body.key, status: "Confirmed" },
        two.cookie,
      )
    ).status,
    200,
  );
  assert.equal(
    (await call("requests", "GET", null, one.cookie)).body[0].status,
    "Confirmed",
  );
  const p = { ...pack, title: "QA itinerary", price: 1250, currency: "USD" };
  assert.equal(
    (await call("admin/packages/qa-trip", "PUT", p, two.cookie)).status,
    200,
  );
  assert.equal(
    (await call("catalog")).body.packages.find((x) => x.id === "qa-trip").price,
    1250,
  );
  await call("admin/packages/qa-trip", "DELETE", null, two.cookie);
  assert.ok(
    !(await call("catalog")).body.packages.some((x) => x.id === "qa-trip"),
  );
  await call("auth/logout", "POST", {}, one.cookie);
  assert.equal((await call("requests", "GET", null, one.cookie)).status, 401);
});
