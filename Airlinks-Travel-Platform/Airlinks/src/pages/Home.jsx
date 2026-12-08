import React, { lazy, Suspense, useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Plane, Building2, ScanLine, Route, Compass, Plus } from "lucide-react";
import Hero from "../components/Hero";
import { Heading, Destination, Package } from "../components/Shared";
import { useApp } from "../state";
const Map = lazy(() => import("../components/Map"));
function Atlas() {
  const ref = useRef(),
    [active, set] = useState(false);
  useEffect(() => {
    const o = new IntersectionObserver(
      (e) => {
        if (e[0].isIntersecting) {
          set(true);
          o.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    o.observe(ref.current);
    return () => o.disconnect();
  }, []);
  return (
    <div ref={ref}>
      {active ? (
        <Suspense fallback={<div className="skeleton" />}>
          <Map />
        </Suspense>
      ) : (
        <div className="skeleton" />
      )}
    </div>
  );
}
export default function Home() {
  const { data, t } = useApp(),
    [region, set] = useState("All destinations");
  const rank = (d) => {
    const i = ["bali", "reykjavik", "tokyo", "paris"].indexOf(d.id);
    return i < 0 ? 10 : i;
  };
  const ds = [...data.destinations]
    .sort((a, b) => rank(a) - rank(b))
    .filter((x) => region === "All destinations" || x.region === region);
  const offers = data.offers.filter(
    (o) => !o.until || o.until >= new Date().toISOString().slice(0, 10),
  );
  return (
    <>
      <Hero />
      <main id="main">
        <section className="wrap block first">
          <Heading
            k="DESTINATION EDIT"
            title={t("Find your next escape.", "உங்கள் அடுத்த பயணம்.")}
            to="/destinations"
            link="View all destinations"
          />
          <div className="chips">
            {["All destinations", "Asia", "Europe", "North America"].map(
              (r) => (
                <button
                  key={r}
                  aria-pressed={r === region}
                  className={r === region ? "selected" : ""}
                  onClick={() => set(r)}
                >
                  {r}
                </button>
              ),
            )}
          </div>
          <div className="destgrid">
            {ds.slice(0, 4).map((d) => (
              <Destination d={d} key={d.id} />
            ))}
          </div>
        </section>
        <div className="tone">
          <section className="wrap block">
            <Heading
              k="FEATURED JOURNEYS"
              title="Itineraries worth exploring."
              link="All tour packages"
              to="/packages"
            />
            <div className="packgrid">
              {data.packages.slice(0, 3).map((p) => (
                <Package key={p.id} p={p} />
              ))}
            </div>
          </section>
        </div>
        <section className="wrap block">
          <Heading k="TRAVEL ASSISTANCE" title="Every part of the journey." />
          <div className="services">
            {[
              [
                Plane,
                "Flights",
                "Discuss routes and cabin preferences.",
                "flights",
              ],
              [
                Building2,
                "Hotels",
                "Find a stay that fits your itinerary.",
                "hotels",
              ],
              [
                ScanLine,
                "Visa assistance",
                "Ask about travel documents.",
                "visa",
              ],
              [
                Route,
                "Custom journeys",
                "Bring flights, stays and activities together.",
                "planner",
              ],
            ].map(([Icon, h, desc, url]) => (
              <Link key={url} to={"/" + url}>
                <Icon />
                <h3>{h}</h3>
                <p>{desc}</p>
              </Link>
            ))}
          </div>
        </section>
        <section className="wrap block">
          <Heading k="THE WORLD MAP" title="Explore the atlas." />
          <Atlas />
          <small>
            Illustrative routes from New Delhi. Ask Airlinks about flight
            availability.
          </small>
        </section>
        <section className="band">
          <div className="wrap split">
            <div>
              <span className="eyebrow">
                <i />
                WHY AIRLINKS
              </span>
              <h2>
                Your journey,
                <br />
                <em>your way.</em>
              </h2>
            </div>
            <div>
              <p>
                Plan flights, stays and airport transfers together. Tell the
                team what matters to you and get international travel assistance
                for your journey.
              </p>
              <Link className="pill lime" to="/planner">
                <Compass size={16} />
                Build my itinerary
              </Link>
            </div>
          </div>
        </section>
        <section className="wrap block split">
          <div>
            <h3>Domestic tours</h3>
            <p>
              Planning a journey through India? Explore published trips or share
              your preferred route.
            </p>
            <Link className="textlink" to="/domestic">
              Explore domestic travel
            </Link>
          </div>
          <div>
            <h3>Special offers</h3>
            {offers.length ? (
              offers.map((o) => (
                <p key={o.id}>
                  <b>{o.title}</b> {o.description}
                </p>
              ))
            ) : (
              <p>
                No offers are currently published. Enquire for a quote for your
                chosen dates.
              </p>
            )}
            <Link className="textlink" to="/contact">
              Contact the team
            </Link>
          </div>
        </section>
        {data.testimonials.length > 0 && (
          <section className="wrap block">
            <Heading k="TRAVELLER STORIES" title="From our travellers." />
            {data.testimonials.map((r) => (
              <blockquote key={r.id}>
                {r.description}
                <cite>{r.author}</cite>
              </blockquote>
            ))}
          </section>
        )}
        <section className="wrap block split">
          <Heading k="TRAVEL NOTES" title="Before you go." />
          <div>
            {[
              [
                "How can I customise my trip?",
                "Use the trip planner to share your route, dates, activities and hotel preferences.",
              ],
              [
                "How do I get a package price?",
                "Open the itinerary and select Enquire now to request a current quote.",
              ],
              [
                "When is my booking confirmed?",
                "Track the request in My bookings. Airlinks updates its status after reviewing availability.",
              ],
            ].map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <Plus size={16} />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
