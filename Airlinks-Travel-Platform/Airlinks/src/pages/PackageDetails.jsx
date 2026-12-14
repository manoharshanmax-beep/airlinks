import Journey from "../components/Journey";
import {journey,journeyText} from "../journeys";
import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useApp } from "../state";
import { Page, duration, download } from "../components/Shared";
import {packageFlight} from "../routes";
import {rupees} from "../demo";
export default function PackageDetails() {
  const { id } = useParams(),
    { data, price, session, fx } = useApp(),
    [i, set] = useState(0),
    p = data.packages.find((p) => p.id === id);
  if (!p)
    return (
      <Page title="Itinerary unavailable">
        <Link to="/packages">See all packages</Link>
      </Page>
    );
  const air=packageFlight(p.destinationId);
  const sections = [
      ["Day-by-day itinerary", p.itinerary],
      ["Accommodation", p.accommodation],
      ["Transportation", p.transport],
      ["Sightseeing", p.sightseeing],
      ["Inclusions", p.inclusions],
      ["Exclusions", p.exclusions],
      ["Available dates", p.availableDates],
    ],
    url = "/planner?package=" + id;
  return (
    <Page title={p.title} image={p.images?.[0]} desc={p.description}>
      <div className="detaillayout">
        <section>
          <p className="metas">
            {p.destination} · {duration(p)} · {p.style}
          </p>
          <Journey plan={journey(p.id)}/>
          {p.images?.length > 1 && (
            <div>
              <img
                className="panelphoto"
                src={p.images[i % p.images.length]}
                alt={p.destination}
              />
              <button className="quiet" onClick={() => set(i + 1)}>
                Next photograph
              </button>
            </div>
          )}
          {sections.map(([k, v], j) => (
            <details key={k} open={j === 0}>
              <summary>{k}</summary>
              {Array.isArray(v) && v.length ? (
                <ul className="timeline">
                  {v.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              ) : (
                <p>
                  {typeof v === "string" && v ? v : "Available by enquiry."}
                </p>
              )}
            </details>
          ))}
        </section>
        <aside className="panel side">
          <span className="eyebrow">
            <i />
            Plan this journey
          </span>
          <h2>{price(p)}</h2>
          {price(p).startsWith("≈") && (
            <small>Exchange rate · {fx?.date}</small>
          )}
          <p>
            {session.mode === "demo" ? "Sample fare per adult. Children travel at half price. Try booking without paying." : "Choose your dates and traveller count. The team will review availability before confirming."}
          </p>
          <Link className="pill lime" to={session.mode === "demo" && !session.user ? "/login?next="+encodeURIComponent(url+"&kind=Booking") : url + "&kind=Booking"}>
            Book now
          </Link>
          <Link className="pill subtle" to={url + "&kind=Package"}>
            Enquire now
          </Link>
          {air&&<div className="fareNote">
            <small>FLIGHT ONLY · ONE WAY</small>
            <strong>Chennai → {air.to}</strong>
            <b>{rupees(air.price)} per person</b>
            <small>Example from <a href={air.url} target="_blank" rel="noreferrer">Skyscanner ↗</a> · 14 Dec 2026. For comparison only. Flights are included in the sample package.</small>
            <Link className="quiet" to={"/custom-booking?flight=1&to="+encodeURIComponent(air.to)}>Compare flight fares →</Link>
          </div>}
          {session.whatsapp && (
            <a
              href={
                "https://wa.me/" +
                session.whatsapp +
                "?text=" +
                encodeURIComponent("Please quote " + p.title)
              }
            >
              WhatsApp enquiry
            </a>
          )}
          <button
            className="quiet"
            onClick={() =>
              download(
                id + "-itinerary.txt",
                [
                  "Airlinks",
                  p.title,
                  p.description,
                  duration(p),
                  price(p),
                  ...journeyText(journey(p.id)),
                  ...sections.flatMap(([k, v]) => [
                    k,
                    ...(Array.isArray(v) && v.length
                      ? v
                      : [v || "Enquire for details"]),
                  ]),
                ].join("\n"),
              )
            }
          >
            Download itinerary
          </button>
        </aside>
      </div>
    </Page>
  );
}
