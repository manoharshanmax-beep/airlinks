import React from "react";
import { useApp } from "../state";
import { Page, Destination, Empty, Heading } from "../components/Shared";
export default function Saved() {
  const { saved, data } = useApp(),
    ds = data.destinations.filter((d) => saved.includes(d.id)),
    others = data.destinations.filter(
      (d) => !saved.includes(d.id) && ds.some((x) => x.style === d.style),
    );
  return (
    <Page title="Saved places">
      {ds.length ? (
        <div className="destgrid">
          {ds.map((d) => (
            <Destination key={d.id} d={d} />
          ))}
        </div>
      ) : (
        <Empty
          title="Start your travel shortlist"
          to="/destinations"
          label="Explore destinations"
        >
          Tap a destination’s heart to save it here.
        </Empty>
      )}
      {others.length > 0 && (
        <section className="block">
          <Heading
            k="BASED ON YOUR SAVED PLACES"
            title="More destinations in your style."
          />
          <div className="destgrid">
            {others.slice(0, 4).map((d) => (
              <Destination key={d.id} d={d} />
            ))}
          </div>
        </section>
      )}
    </Page>
  );
}
