import Journey from "../components/Journey";

import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useApp, api } from "../state";
import { Page, Empty } from "../components/Shared";
import Ticket from "../components/Ticket";
export default function Bookings() {
  const { session, ready } = useApp(),
    [rows, set] = useState(null),
    [err, error] = useState("");
  const refresh = () => {
    error("");
    api("requests")
      .then((x) => set(x.sort((a, b) => b.created.localeCompare(a.created))))
      .catch((e) => error(e.message));
  };
  useEffect(() => {
    if (session.user) refresh();
  }, [session.user?.id]);
  return (
    <Page
      title="My bookings"
      desc="Track booking requests and travel enquiries from your account."
    >
      <div className="actions">
        <Link to="/saved" className="pill subtle">
          Saved places
        </Link>
        <Link to="/login" className="pill subtle">
          My account
        </Link>
        {session.user && <button onClick={refresh}>Refresh</button>}
      </div>
      {!ready ? (
        <div className="skeleton" />
      ) : !session.user ? (
        <Empty
          title="Sign in to see your trips"
          to="/login?next=/bookings"
          label="Sign in"
        >
          Your enquiries and booking history are linked to your traveller
          account.
        </Empty>
      ) : err ? (
        <p role="alert">{err}</p>
      ) : !rows ? (
        <div className="skeleton" />
      ) : !rows.length ? (
        <Empty
          title="Your journeys start here"
          to="/packages"
          label="Plan a trip"
        >
          Submitted requests will appear here.
        </Empty>
      ) : (
        rows.map((r) => {
          if(r.demo && r.status==="Confirmed") return <Ticket key={r.key} trip={r}/>;
          const days = Math.ceil((Date.parse(r.start) - Date.now()) / 86400000);
          return (
            <article className="panel request" key={r.key}>
              <small>
                {r.id} · {r.kind}
              </small>
              <h3>{r.destination || r.kind}</h3>
              <b>{r.status}</b>
              <p>
                {r.start || "Flexible dates"} · {r.demo?"Demo enquiry":r.email}
              </p>
              {r.status === "Confirmed" && days >= 0 && (
                <p>{days} days until departure</p>
              )}
              <Journey plan={r.plan}/>
              <details>
                <summary>Enquiry details</summary>
                <p>
                  {[
                    r.departure,
                    r.destination,
                    r.budget,
                    r.hotel,
                    r.transport,
                    r.activities,
                    r.requirements,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </details>
            </article>
          );
        })
      )}
    </Page>
  );
}
