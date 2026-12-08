import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Page, Destination, Empty } from "../components/Shared";
import { useApp } from "../state";
export default function Destinations() {
  const { data, compare, toggle } = useApp(),
    [q, set] = useState(""),
    [region, sel] = useState("");
  const ds = data.destinations.filter(
    (d) =>
      (!region || d.region === region) &&
      (d.name + " " + d.country + " " + d.style)
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  return (
    <Page
      title="Destinations"
      image="/media/bali.webp"
      desc="Find your next stop, save your favourites and compare up to three places."
    >
      <div className="toolbar">
        <input
          aria-label="Search destinations"
          type="search"
          placeholder="Search destinations or travel styles"
          value={q}
          onChange={(e) => set(e.target.value)}
        />
        <select
          aria-label="Region"
          value={region}
          onChange={(e) => sel(e.target.value)}
        >
          <option value="">All regions</option>
          {[...new Set(data.destinations.map((d) => d.region))].map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
        <Link className="pill subtle" to="/compare">
          Compare ({compare.length})
        </Link>
      </div>
      <div className="destgrid">
        {ds.map((d) => (
          <div key={d.id}>
            <Destination d={d} />
            <label className="check">
              <input
                type="checkbox"
                checked={compare.includes(d.id)}
                onChange={() => toggle(d.id)}
              />
              Compare {d.name}
            </label>
          </div>
        ))}
      </div>
      {!ds.length && (
        <Empty title="No matches">Try a different name or region.</Empty>
      )}
    </Page>
  );
}
