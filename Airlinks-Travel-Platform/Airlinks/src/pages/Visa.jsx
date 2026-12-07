import React from "react";
import { Page } from "../components/Shared";
import Enquiry from "../components/Enquiry";
export default function Visa() {
  return (
    <Page
      title="Visa assistance"
      image="/media/paris.webp"
      desc="Ask about travel documentation. Please omit passport numbers and scans."
    >
      <Enquiry kind="Visa" />
    </Page>
  );
}
