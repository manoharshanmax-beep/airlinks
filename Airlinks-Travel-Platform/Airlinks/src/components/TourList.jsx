import React from "react";
import { useSearchParams } from "react-router-dom";
import { Page, Package, Empty } from "./Shared";
import { useApp } from "../state";
export default function TourList({ type }) {
  const { data, currency, amount } = useApp(),
    [p, set] = useSearchParams(),
    get = (k) => p.get(k) || "",
    update = (k, v) => {
      const q = new URLSearchParams(p);
      v ? q.set(k, v) : q.delete(k);
      set(q, { replace: true });
    };
  const dur = get("duration"),
    cap = get("budget"),
    travel = type || get("type"),
    q = get("q").toLowerCase();
  const list = data.packages.filter((x) => {
    const d = data.destinations.find((d) => d.id === x.destinationId);
    return (
      (!q ||
        [x.title, x.destination, d?.name, d?.country]
          .join(" ")
          .toLowerCase()
          .includes(q)) &&
      (!travel || x.travelType === travel) &&
      (!get("style") || x.style === get("style")) &&
      (!cap || (amount(x) != null && amount(x) <= Number(cap))) &&
      (!dur ||
        (x.nights != null &&
          (dur === "short"
            ? x.nights <= 5
            : dur === "medium"
              ? x.nights >= 6 && x.nights <= 9
              : x.nights >= 10)))
    );
  });
  return (
    <Page
      title={type ? type + " tours" : "Tour packages"}
      image={type === "Domestic" ? null : "/media/reykjavik.webp"}
      desc="Choose a destination, a travel style and the time you have to explore."
    >
      <div className="listlayout">
        <aside className="filter">
          <h3>Filter trips</h3>
          <label>
            Destination
            <input
              type="search"
              value={get("q")}
              placeholder="City, country or package"
              onChange={(e) => update("q", e.target.value)}
            />
          </label>
          {[
            [
              "style",
              "Travel style",
              [...new Set(data.packages.map((x) => x.style))],
            ],
            ...(!type
              ? [["type", "Trip type", ["Domestic", "International"]]]
              : []),
          ].map(([k, l, opts]) => (
            <label key={k}>
              {l}
              <select
                value={get(k)}
                onChange={(e) => update(k, e.target.value)}
              >
                <option value="">All options</option>
                {opts.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          ))}
          <label>
            Duration
            <select
              value={dur}
              onChange={(e) => update("duration", e.target.value)}
            >
              <option value="">Any duration</option>
              <option value="short">Up to 5 nights</option>
              <option value="medium">6–9 nights</option>
              <option value="long">10+ nights</option>
            </select>
          </label>
          <label>
            Maximum budget ({currency})
            <input
              type="number"
              min="0"
              value={cap}
              onChange={(e) => update("budget", e.target.value)}
            />
          </label>
          <button className="quiet" onClick={() => set({})}>
            Reset filters
          </button>
        </aside>
        <div>
          <p className="count">{list.length} itineraries</p>
          {list.length ? (
            <div className="packgrid">
              {list.map((p) => (
                <Package p={p} key={p.id} />
              ))}
            </div>
          ) : (
            <Empty
              title={
                type === "Domestic"
                  ? "Plan a journey through India"
                  : "No matching itineraries"
              }
              to="/planner"
              label="Create a trip enquiry"
            >
              {type === "Domestic"
                ? "No domestic package is currently published. Tell us your route and dates."
                : cap
                  ? "Budget filters include only itineraries with approved prices."
                  : "Try another filter or request a customised journey."}
            </Empty>
          )}
        </div>
      </div>
    </Page>
  );
}
