import React from "react";
import { Link } from "react-router-dom";
import { useApp } from "../state";
import { Page, Empty } from "../components/Shared";
export default function Compare() {
  const { data, compare, toggle } = useApp(),
    ds = data.destinations.filter((d) => compare.includes(d.id));
  return (
    <Page title="Compare destinations">
      {ds.length ? (
        <>
          <div className="comparegrid">
            {ds.map((d) => (
              <article className="panel" key={d.id}>
                <img className="panelphoto" src={d.image} alt={d.name} />
                <h3>{d.name}</h3>
                <dl className="summary">
                  {[
                    ["Country", d.country],
                    ["Region", d.region],
                    ["Style", d.style],
                    [
                      "Itineraries",
                      data.packages.filter((p) => p.destinationId === d.id)
                        .length,
                    ],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
                <p>{d.description}</p>
                <button className="quiet" onClick={() => toggle(d.id)}>
                  Remove
                </button>
              </article>
            ))}
          </div>
          <Link className="quiet" to="/destinations">
            Choose more places
          </Link>
        </>
      ) : (
        <Empty
          title="Choose places to compare"
          to="/destinations"
          label="Browse destinations"
        >
          Select the compare checkbox on up to three destination cards.
        </Empty>
      )}
    </Page>
  );
}
