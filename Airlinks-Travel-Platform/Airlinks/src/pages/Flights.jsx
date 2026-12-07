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
      <Enquiry kind="Flight" />
    </Page>
  );
}
