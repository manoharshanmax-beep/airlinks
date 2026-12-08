import React from "react";
import { Page } from "../components/Shared";
import Enquiry from "../components/Enquiry";
import c from "../data/company.json";
import { useApp } from "../state";
export default function Contact() {
  const { session } = useApp();
  return (
    <Page title="Contact Airlinks" desc="Get in touch with the travel team.">
      <div className="actions">
        <a className="textlink" href={"mailto:" + c.email}>
          {c.email}
        </a>
        {c.address && (
          <a
            href={
              c.officeMapUrl ||
              "https://www.google.com/maps/search/?api=1&query=" +
                encodeURIComponent(c.address)
            }
          >
            {c.address}
          </a>
        )}
        {session.whatsapp && (
          <a href={"https://wa.me/" + session.whatsapp}>WhatsApp enquiry</a>
        )}
      </div>
      <Enquiry kind="General" />
    </Page>
  );
}
