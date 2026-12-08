import React from "react";
import { Page } from "../components/Shared";
import Enquiry from "../components/Enquiry";
export default function Hotels() {
  return (
    <Page
      title="Hotel enquiries"
      image="/media/maldives.webp"
      desc="Share your preferences and travel dates with the Airlinks team."
    >
      <Enquiry kind="Hotel" />
    </Page>
  );
}
