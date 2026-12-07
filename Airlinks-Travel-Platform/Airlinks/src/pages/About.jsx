import React from "react";
import { Link } from "react-router-dom";
import { Page, Heading } from "../components/Shared";
import c from "../data/company.json";
import { useApp } from "../state";
export default function About() {
  const { data } = useApp();
  return (
    <Page
      title="About Airlinks"
      image="/media/reykjavik.webp"
      desc={c.description}
    >
      <Heading k="TRAVEL SMARTER" title="From departure to arrival." />
      <div className="services">
        {c.services.map((s) => (
          <Link
            key={s.id}
            to={
              ["flights", "hotels", "visa", "packages"].includes(s.id)
                ? "/" + s.id
                : "/contact"
            }
          >
            <h3>{s.title}</h3>
            <p>{s.description}</p>
          </Link>
        ))}
      </div>
      {data.content.map((s) => (
        <section className="block" key={s.id}>
          <h2>{s.title}</h2>
          <p>{s.description}</p>
        </section>
      ))}
    </Page>
  );
}
