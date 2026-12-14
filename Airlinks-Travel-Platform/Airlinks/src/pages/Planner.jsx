import React from "react";
import { useSearchParams } from "react-router-dom";
import { Page } from "../components/Shared";
import { Link } from "react-router-dom";
import Enquiry from "../components/Enquiry";
import { useApp } from "../state";
export default function Planner() {
  const [p] = useSearchParams(),
    { data } = useApp(),
    pack = data.packages.find((x) => x.id === p.get("package")),
    kind = pack
      ? p.get("kind") === "Booking"
        ? "Booking"
        : "Package"
      : "Trip planner";
  return (
    <Page
      title={
        pack
          ? kind === "Booking"
            ? "Request a booking"
            : "Package enquiry"
          : "Customised trip planner"
      }
      image={pack?.images?.[0] || "/media/bali.webp"}
      desc="Build your journey around the places, dates and experiences that matter to you."
    >
      {!pack && <Link className="pill lime" style={{marginBottom:20}} to="/custom-booking">Custom booking · Visa, flights and hotels</Link>}
      <Enquiry key={p.toString()} kind={kind} pack={pack} />
    </Page>
  );
}
