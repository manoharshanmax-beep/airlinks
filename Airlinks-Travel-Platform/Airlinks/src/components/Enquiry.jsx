import React, { useState, useEffect } from "react";
import { Link, useSearchParams, useLocation } from "react-router-dom";
import { Check, Send } from "lucide-react";
import { useApp, api } from "../state";
export const names = {
  name: "Full name",
  email: "Contact email",
  departure: "Departure city",
  destination: "Destination",
  start: "Departure / check-in",
  end: "Return / check-out",
  adults: "Adults",
  children: "Children",
  budget: "Budget and currency",
  hotel: "Hotel preference",
  transport: "Transport preference",
  activities: "Activities",
  requirements: "Special requirements",
};
export default function Enquiry({ kind = "Trip planner", pack }) {
  const { data, session, t } = useApp(),
    [p] = useSearchParams(),
    loc = useLocation(),
    draft = "al-draft:" + loc.pathname + loc.search;
  const [f, set] = useState(() => {
      try {
        const old = JSON.parse(sessionStorage.getItem(draft));
        if (old) return old;
      } catch {}
      return {
        key: crypto.randomUUID(),
        name: "",
        email: session.user?.email || "",
        destination: pack?.destination || p.get("destination") || "",
        adults: "1",
        children: "0",
      };
    }),
    [review, step] = useState(false),
    [busy, lock] = useState(false),
    [err, error] = useState(""),
    [receipt, done] = useState(null);
  useEffect(() => {
    if (!receipt) sessionStorage.setItem(draft, JSON.stringify(f));
  }, [f, draft, receipt]);
  useEffect(() => {
    if (session.user?.email && !f.email)
      set((v) => ({ ...v, email: session.user.email }));
  }, [session.user?.email]);
  const full = ["Trip planner", "Package", "Booking"].includes(kind),
    general = kind === "General",
    fields = [
      "name",
      "email",
      ...(!general
        ? [
            ...(kind === "Hotel" ? [] : ["departure"]),
            "destination",
            "start",
            "end",
            "adults",
            "children",
          ]
        : []),
      ...(full
        ? ["budget", "hotel", "transport", "activities"]
        : kind === "Hotel"
          ? ["hotel", "budget"]
          : kind === "Flight"
            ? ["budget"]
            : []),
      "requirements",
    ];
  const choices = {
    hotel: [
      "Boutique hotel",
      "Resort",
      "Villa",
      "Apartment",
      "Open to suggestions",
    ],
    transport: [
      "Private transfer",
      "Rail",
      "Public transport",
      "Self-drive",
      "Open to suggestions",
    ],
  };
  const today = new Date().toISOString().slice(0, 10);
  async function send() {
    error("");
    lock(true);
    try {
      const r = await api("requests", "POST", {
        ...f,
        kind,
        packageId: pack?.id,
      });
      done(r);
      sessionStorage.removeItem(draft);
    } catch (e) {
      error(e.message);
    } finally {
      lock(false);
    }
  }
  if (receipt)
    return (
      <section className="panel" role="status">
        <Check />
        <h2>Request received</h2>
        <p>
          Your reference is <b>{receipt.id}</b>. Follow its status in My
          bookings.
        </p>
        {receipt.notification === "Delivery failed" && (
          <p>Your enquiry was saved. Email notification failed.</p>
        )}
        <Link className="pill primary" to="/bookings">
          View my bookings
        </Link>
      </section>
    );
  return (
    <div className="formlayout">
      <section className="panel">
        <span className="eyebrow">
          <i />
          {kind} enquiry
        </span>
        <h2>
          {review
            ? t("Review your enquiry", "கோரிக்கையை சரிபார்க்கவும்")
            : t("Your details", "உங்கள் விவரங்கள்")}
        </h2>
        {err && (
          <p role="alert" className="error">
            {err}
          </p>
        )}
        {review ? (
          <>
            <dl className="summary">
              {fields
                .filter((k) => f[k])
                .map((k) => (
                  <div key={k}>
                    <dt>{names[k]}</dt>
                    <dd>{f[k]}</dd>
                  </div>
                ))}
            </dl>
            <div className="actions">
              {session.user ? (
                <button className="pill primary" disabled={busy} onClick={send}>
                  <Send size={16} />
                  {busy ? "Submitting…" : "Submit enquiry"}
                </button>
              ) : (
                <Link
                  className="pill primary"
                  to={
                    "/login?next=" +
                    encodeURIComponent(loc.pathname + loc.search)
                  }
                >
                  Sign in to submit
                </Link>
              )}
              <button className="quiet" onClick={() => step(false)}>
                Edit details
              </button>
            </div>
          </>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              step(true);
            }}
          >
            <div className="fields">
              {fields.map((k) => {
                const val = f[k] ?? "",
                  change = (e) => set({ ...f, [k]: e.target.value }),
                  required =
                    ["name", "email", "destination"].includes(k) ||
                    (kind === "Booking" && k === "start"),
                  opts =
                    choices[k] ||
                    (k === "start" && pack?.availableDates?.length
                      ? pack.availableDates.filter((d) => d >= today)
                      : null);
                return (
                  <label className={k === "requirements" ? "wide" : ""} key={k}>
                    {names[k]}
                    {required ? " *" : ""}
                    {opts ? (
                      <select value={val} required={required} onChange={change}>
                        <option value="">Select an option</option>
                        {opts.map((x) => (
                          <option key={x}>{x}</option>
                        ))}
                      </select>
                    ) : k === "requirements" ? (
                      <textarea
                        rows="4"
                        maxLength="2500"
                        value={val}
                        onChange={change}
                      />
                    ) : (
                      <input
                        required={required}
                        value={val}
                        readOnly={k === "destination" && !!pack}
                        onChange={change}
                        list={
                          k === "destination" ? "enquiry-places" : undefined
                        }
                        type={
                          k === "email"
                            ? "email"
                            : ["start", "end"].includes(k)
                              ? "date"
                              : ["adults", "children"].includes(k)
                                ? "number"
                                : "text"
                        }
                        min={
                          k === "adults"
                            ? 1
                            : k === "children"
                              ? 0
                              : k === "start"
                                ? today
                                : k === "end"
                                  ? f.start || today
                                  : undefined
                        }
                        max={
                          ["adults", "children"].includes(k) ? 99 : undefined
                        }
                        maxLength="300"
                        placeholder={
                          k === "budget" ? "e.g. INR 80,000" : undefined
                        }
                      />
                    )}
                  </label>
                );
              })}
            </div>
            <datalist id="enquiry-places">
              {data.destinations.map((d) => (
                <option key={d.id} value={d.name} />
              ))}
            </datalist>
            <button className="pill primary">
              {t("Review enquiry", "கோரிக்கையைப் பார்க்க")}
            </button>
          </form>
        )}
      </section>
      <aside className="panel side">
        {pack?.images?.[0] && (
          <img src={pack.images[0]} alt={pack.destination} />
        )}
        <span className="eyebrow">
          <i />
          Your enquiry
        </span>
        <h3>{pack?.title || kind}</h3>
        <p>{f.destination || "Share your preferences with Airlinks."}</p>
        {!general && (
          <small>
            {f.adults} adult(s) · {f.children} child(ren)
          </small>
        )}
        <hr />
        <p>
          The team reviews your dates, availability and final quote before
          confirming the trip.
        </p>
      </aside>
    </div>
  );
}
