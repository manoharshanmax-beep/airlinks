import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useApp, api } from "../state";
import { Page, Empty, download } from "../components/Shared";
const schemas = {
  destinations: [
    "name",
    "country",
    "region",
    "travelType",
    "style",
    "lat",
    "lng",
    "image",
    "description",
  ],
  packages: [
    "title",
    "destinationId",
    "travelType",
    "style",
    "description",
    "price",
    "currency",
    "days",
    "nights",
    "images",
    "itinerary",
    "accommodation",
    "transport",
    "sightseeing",
    "inclusions",
    "exclusions",
    "availableDates",
  ],
  offers: ["title", "description", "until"],
  testimonials: ["title", "author", "description"],
  banners: ["title", "subtitle", "description", "image"],
  content: ["title", "description"],
};
const lists = [
  "images",
  "itinerary",
  "sightseeing",
  "inclusions",
  "exclusions",
  "availableDates",
];
const titles = {
  destinationId: "Destination",
  travelType: "Travel type",
  images: "Image URLs or uploaded paths",
  availableDates: "Available dates (YYYY-MM-DD)",
  until: "Offer expiry",
  image: "Image URL or uploaded path",
  lat: "Latitude",
  lng: "Longitude",
};
const states = [
  "Received",
  "In review",
  "Quoted",
  "Confirmed",
  "Cancelled",
  "Closed",
];
function Editor({ kind, record, onClose }) {
  const { data, reload, note } = useApp(),
    [value, set] = useState(() => ({
      ...record,
      ...Object.fromEntries(
        lists.map((k) => [k, (record[k] || []).join("\n")]),
      ),
    })),
    [busy, lock] = useState(false),
    [msg, error] = useState("");
  const put = (k, v) => set((f) => ({ ...f, [k]: v }));
  const id = record.id || "al-" + crypto.randomUUID();
  async function save(e) {
    e.preventDefault();
    lock(true);
    error("");
    try {
      const v = { ...value };
      for (const k of lists)
        v[k] = String(v[k] || "")
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);
      if (kind === "packages")
        v.destination = data.destinations.find(
          (x) => x.id === v.destinationId,
        )?.name;
      if (kind === "destinations") v.title = v.name;
      await api("admin/" + kind + "/" + id, "PUT", v);
      await reload();
      note("Changes saved");
      onClose();
    } catch (e) {
      error(e.message);
    } finally {
      lock(false);
    }
  }
  async function upload(e) {
    const file = e.target.files[0];
    if (!file) return;
    lock(true);
    error("");
    try {
      if (file.size > 650000) throw Error("Choose an image under 650 KB.");
      const b64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(",")[1]);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const r = await api("admin/image", "POST", {
        type: file.type,
        data: b64,
      });
      put(
        kind === "packages" ? "images" : "image",
        kind === "packages"
          ? [value.images, r.url].filter(Boolean).join("\n")
          : r.url,
      );
    } catch (e) {
      error(e.message);
    } finally {
      lock(false);
    }
  }
  return (
    <form className="panel" onSubmit={save}>
      <h2>
        {record.id ? "Edit" : "Add"}{" "}
        {kind === "content" ? "website content" : kind}
      </h2>
      <div className="fields">
        {schemas[kind].map((k) => {
          const opts =
            k === "travelType"
              ? ["Domestic", "International"]
              : k === "currency"
                ? ["USD", "INR", "EUR", "GBP"]
                : k === "destinationId"
                  ? data.destinations.map((d) => [d.id, d.name])
                  : null;
          const multiline =
            lists.includes(k) ||
            ["description", "transport", "accommodation"].includes(k);
          return (
            <label className={multiline ? "wide" : ""} key={k}>
              {titles[k] || k.charAt(0).toUpperCase() + k.slice(1)}
              {lists.includes(k) ? " · one per line" : ""}
              {opts ? (
                <select
                  required
                  value={value[k] || ""}
                  onChange={(e) => put(k, e.target.value)}
                >
                  <option value="">Select</option>
                  {opts.map((x) => (
                    <option
                      key={Array.isArray(x) ? x[0] : x}
                      value={Array.isArray(x) ? x[0] : x}
                    >
                      {Array.isArray(x) ? x[1] : x}
                    </option>
                  ))}
                </select>
              ) : multiline ? (
                <textarea
                  rows={3}
                  value={value[k] || ""}
                  onChange={(e) => put(k, e.target.value)}
                />
              ) : (
                <input
                  required={["title", "name", "lat", "lng", "author"].includes(
                    k,
                  )}
                  value={value[k] ?? ""}
                  type={
                    ["price", "days", "nights", "lat", "lng"].includes(k)
                      ? "number"
                      : k === "until"
                        ? "date"
                        : "text"
                  }
                  step={["price", "lat", "lng"].includes(k) ? "any" : undefined}
                  onChange={(e) => put(k, e.target.value)}
                />
              )}
            </label>
          );
        })}
      </div>
      {["destinations", "packages", "banners"].includes(kind) && (
        <label>
          Upload photograph (under 650 KB)
          <input
            type="file"
            accept="image/jpeg,image/webp,image/png"
            onChange={upload}
            disabled={busy}
          />
        </label>
      )}
      {msg && <p role="alert">{msg}</p>}
      <div className="actions">
        <button disabled={busy} className="pill primary">
          {busy ? "Working…" : "Save changes"}
        </button>
        <button type="button" onClick={onClose}>
          Cancel
        </button>
      </div>
    </form>
  );
}
export default function Admin() {
  const { data, session, ready, reload, identify, note } = useApp(),
    [tab, choose] = useState("requests"),
    [rows, set] = useState(null),
    [record, edit] = useState(null),
    [msg, error] = useState(""),
    [filter, sel] = useState(""),
    [code, setup] = useState(
      () => new URLSearchParams(location.hash.slice(1)).get("setup") || "",
    );
  async function load() {
    try {
      set(
        (await api("admin/requests")).sort((a, b) =>
          b.created.localeCompare(a.created),
        ),
      );
      error("");
    } catch (e) {
      error(e.message);
    }
  }
  useEffect(() => {
    if (session.user?.admin) load();
  }, [session.user?.admin]);
  async function remove(r) {
    if (!confirm("Remove " + (r.name || r.title) + " from the public site?"))
      return;
    try {
      await api("admin/" + tab + "/" + r.id, "DELETE");
      await reload();
      note("Removed from site");
    } catch (e) {
      error(e.message);
    }
  }
  async function status(r, s) {
    try {
      await api("admin/requests", "PATCH", { key: r.key, status: s });
      await load();
    } catch (e) {
      error(e.message);
    }
  }
  const visible = (rows || [])
    .filter((r) => (tab === "bookings" ? r.kind === "Booking" : true))
    .filter((r) => !filter || filter === r.status);
  function csv() {
    const safe = (x) => {
      const v = String(x ?? "");
      return (
        '"' +
        (/^[=+@\-\t\r]/.test(v) ? "'" : "") +
        v.replaceAll('"', '""') +
        '"'
      );
    };
    const fields = [
      "id",
      "kind",
      "created",
      "status",
      "name",
      "email",
      "departure",
      "destination",
      "start",
      "end",
      "adults",
      "children",
      "budget",
    ];
    download(
      "airlinks-bookings.csv",
      [
        fields,
        ...(rows || [])
          .filter((r) => r.kind === "Booking")
          .map((r) => fields.map((k) => r[k])),
      ]
        .map((a) => a.map(safe).join(","))
        .join("\r\n"),
      "text/csv",
    );
  }
  return (
    <Page
      title="Admin dashboard"
      desc="Manage the live catalogue, customer enquiries and booking requests."
    >
      {!ready ? (
        <div className="skeleton" />
      ) : !session.user ? (
        <Empty
          title="Administrator sign-in"
          to="/login?next=/admin"
          label="Sign in"
        >
          Use an authorised account to manage Airlinks.
        </Empty>
      ) : !session.user.admin ? (
        <section className="panel">
          <h2>Administrator access required</h2>
          <p>
            Signed in as {session.user.email}. Ask the site owner to authorise
            this account.
          </p>
          {session.mode === "sites" && (
            <details open={!!code}>
              <summary>Owner setup invitation</summary>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    await api("claim", "POST", { code });
                    history.replaceState(null, "", "/admin");
                    setup("");
                    await identify();
                  } catch (e) {
                    error(e.message);
                  }
                }}
              >
                <label>
                  One-time setup code
                  <input
                    type="password"
                    required
                    value={code}
                    onChange={(e) => setup(e.target.value)}
                  />
                </label>
                <button className="pill primary">
                  Activate administrator access
                </button>
              </form>
            </details>
          )}
          <p role="status">{msg}</p>
        </section>
      ) : (
        <>
          <div className="stats">
            {[
              ["Travel requests", rows?.length],
              [
                "Booking requests",
                rows?.filter((x) => x.kind === "Booking").length,
              ],
              [
                "Confirmed bookings",
                rows?.filter(
                  (x) => x.kind === "Booking" && x.status === "Confirmed",
                ).length,
              ],
              ["Published packages", data.packages.length],
            ].map(([l, n]) => (
              <div key={l}>
                <b>{n ?? "—"}</b>
                {l}
              </div>
            ))}
          </div>
          <div className="adminnav">
            {["requests", "bookings", "customers", ...Object.keys(schemas)].map(
              (k) => (
                <button
                  className={tab === k ? "selected" : ""}
                  key={k}
                  onClick={() => {
                    choose(k);
                    edit(null);
                    error("");
                    sel("");
                  }}
                >
                  {k.charAt(0).toUpperCase() + k.slice(1)}
                </button>
              ),
            )}
          </div>
          {msg && (
            <p role="alert" className="error">
              {msg}
            </p>
          )}
          {schemas[tab] ? (
            record ? (
              <Editor
                key={tab + record.id}
                kind={tab}
                record={record}
                onClose={() => edit(null)}
              />
            ) : (
              <>
                <button className="pill primary" onClick={() => edit({})}>
                  Add entry
                </button>
                {data[tab].map((r) => (
                  <div className="adminrow" key={r.id}>
                    <strong>{r.title || r.name}</strong>
                    <div>
                      <button onClick={() => edit(r)}>Edit</button>
                      <button onClick={() => remove(r)}>Delete</button>
                    </div>
                  </div>
                ))}
              </>
            )
          ) : !rows ? (
            <div className="skeleton" />
          ) : tab === "customers" ? (
            <div className="tablewrap">
              <table>
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Contact email</th>
                    <th>Requests</th>
                  </tr>
                </thead>
                <tbody>
                  {[...new Set(rows.map((x) => x.owner))].map((id) => {
                    const rs = rows.filter((r) => r.owner === id);
                    return (
                      <tr key={id}>
                        <td>{rs[0].name}</td>
                        <td>{rs[0].email}</td>
                        <td>{rs.length}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <>
              <div className="toolbar">
                <select
                  aria-label="Filter status"
                  value={filter}
                  onChange={(e) => sel(e.target.value)}
                >
                  <option value="">All statuses</option>
                  {states.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
                <button className="pill subtle" onClick={csv}>
                  Export booking report
                </button>
                <button onClick={load}>Refresh</button>
              </div>
              {visible.length ? (
                visible.map((r) => (
                  <article className="panel request" key={r.key}>
                    <small>
                      {r.id} · {r.kind} · {r.created.slice(0, 10)}
                    </small>
                    <h3>{r.destination || r.kind}</h3>
                    <p>
                      {r.name} · {r.email}
                    </p>
                    <details>
                      <summary>Customer enquiry</summary>
                      <dl className="summary">
                        {Object.entries(r)
                          .filter(
                            ([k, v]) =>
                              v && !["key", "id", "owner"].includes(k),
                          )
                          .map(([k, v]) => (
                            <div key={k}>
                              <dt>{k}</dt>
                              <dd>{v}</dd>
                            </div>
                          ))}
                      </dl>
                    </details>
                    <label>
                      Status
                      <select
                        value={r.status}
                        onChange={(e) => status(r, e.target.value)}
                      >
                        {states.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </label>
                  </article>
                ))
              ) : (
                <Empty title="No matching requests">
                  New enquiries appear here after submission.
                </Empty>
              )}
            </>
          )}
        </>
      )}
    </Page>
  );
}
