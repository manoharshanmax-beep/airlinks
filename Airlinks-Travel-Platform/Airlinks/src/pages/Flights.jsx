import {Link} from "react-router-dom";
import React from "react";
import { Page } from "../components/Shared";
import Enquiry from "../components/Enquiry";
export default function Flights() {
  return (
    <Page
      title="Flight enquiries"
      image="/media/tokyo.webp"
      desc="Share your preferences and travel dates with the Airlinks team."
    >
      <Link className="pill lime" style={{marginBottom:24}} to="/custom-booking?flight=1">Compare flight prices ↗</Link>
      <Enquiry kind="Flight" />
    </Page>
  );
}
