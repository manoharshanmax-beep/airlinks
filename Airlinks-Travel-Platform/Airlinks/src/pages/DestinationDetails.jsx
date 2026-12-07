import React from "react";
import { Link, useParams } from "react-router-dom";
import { Page, Package, Empty } from "../components/Shared";
import { useApp } from "../state";
export default function DestinationDetails() {
  const { id } = useParams(),
    { data, saved, heart } = useApp(),
    d = data.destinations.find((x) => x.id === id);
  if (!d)
    return (
      <Page title="Destination unavailable">
        <Link to="/destinations">Browse destinations</Link>
      </Page>
    );
  const list = data.packages.filter((p) => p.destinationId === id);
  return (
    <Page title={d.name} image={d.image} desc={d.description}>
      <div className="actions">
        <button className="pill subtle" onClick={() => heart(id)}>
          {saved.includes(id) ? "Remove saved place" : "Save destination"}
        </button>
        <Link
          className="pill primary"
          to={"/planner?destination=" + encodeURIComponent(d.name)}
        >
          Plan this trip
        </Link>
      </div>
      <h2>Listed itineraries</h2>
      {list.length ? (
        <div className="packgrid">
          {list.map((p) => (
            <Package key={p.id} p={p} />
          ))}
        </div>
      ) : (
        <Empty title="Custom journeys available by enquiry">
          Share your preferred itinerary in the trip planner.
        </Empty>
      )}
    </Page>
  );
}
