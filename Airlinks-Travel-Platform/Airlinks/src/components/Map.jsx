import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useApp } from "../state";
export default function Atlas() {
  const { data } = useApp(),
    ref = useRef(),
    map = useRef(),
    [id, set] = useState("reykjavik"),
    ds = data.destinations,
    d = ds.find((x) => x.id === id) || ds[0];
  const fingerprint = JSON.stringify(ds);
  useEffect(() => {
    const m = L.map(ref.current, {
      scrollWheelZoom: false,
      minZoom: 1,
      maxZoom: 13,
    }).setView([28, 35], 2);
    map.current = m;
    let active = true;
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(m);
    fetch("/media/world.json")
      .then((r) => r.json())
      .then((world) => {
        if (active)
          L.geoJSON(world, {
            style: {
              color: "#627d6a",
              weight: 1,
              fillColor: "#b9cbb5",
              fillOpacity: 0.45,
            },
            onEachFeature: (f, l) =>
              l.on("click", () => {
                const n = f.properties.name,
                  place = ds.find(
                    (x) =>
                      x.country === n ||
                      (n === "United States of America" &&
                        x.country === "United States"),
                  );
                if (place) set(place.id);
                else
                  l.bindPopup(
                    document.createTextNode(n + " · No listed tours"),
                  ).openPopup();
              }),
          })
            .addTo(m)
            .bringToBack();
      })
      .catch(() => {});
    for (const x of ds) {
      const path = Array.from({ length: 27 }, (_, i) => {
        const t = i / 26;
        return [
          28.6139 + (x.lat - 28.6139) * t + 8 * Math.sin(t * Math.PI),
          77.209 + (x.lng - 77.209) * t,
        ];
      });
      L.polyline(path, {
        interactive: false,
        className: "flight-path",
        color: "#638b62",
        weight: 1.5,
        dashArray: "5 7",
      }).addTo(m);
      const el = document.createElement("div"),
        im = document.createElement("img"),
        a = document.createElement("a");
      im.src = x.image;
      im.alt = x.name;
      a.href = "/destinations/" + x.id;
      a.textContent = "Explore " + x.name;
      el.append(im, a);
      L.circleMarker([x.lat, x.lng], {
        radius: 6,
        color: "#fff",
        weight: 2,
        fillColor: "#365c3d",
        fillOpacity: 1,
      })
        .addTo(m)
        .bindPopup(el)
        .on("click", () => set(x.id));
    }
    const ro = new ResizeObserver(() => m.invalidateSize());
    ro.observe(ref.current);
    return () => {
      active = false;
      ro.disconnect();
      m.remove();
    };
  }, [fingerprint]);
  useEffect(() => {
    if (
      !d ||
      !map.current ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const m = map.current;
    const icon = L.divIcon({
      className: "atlas-plane",
      html: "✈",
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });
    const plane = L.marker([28.6139, 77.209], {
      icon,
      interactive: false,
      keyboard: false,
    }).addTo(m);
    let frame,
      visible = false,
      last = 0;
    const update = (time) => {
      if (visible && !document.hidden && time - last > 60) {
        const t = (time % 16000) / 16000;
        plane.setLatLng([
          28.6139 + (d.lat - 28.6139) * t + 8 * Math.sin(t * Math.PI),
          77.209 + (d.lng - 77.209) * t,
        ]);
        last = time;
      }
      frame = requestAnimationFrame(update);
    };
    const observer = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
    });
    observer.observe(ref.current);
    frame = requestAnimationFrame(update);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      plane.remove();
    };
  }, [d?.id, fingerprint]);
  return (
    <div className="maplayout">
      <div className="map" ref={ref} aria-label="Interactive destination map" />
      {d && (
        <div className="mapcard">
          <label>
            Destination atlas
            <select
              value={d.id}
              onChange={(e) => {
                const x = ds.find((x) => x.id === e.target.value);
                set(x.id);
                map.current.flyTo([x.lat, x.lng], 4);
              }}
            >
              {ds.map((x) => (
                <option value={x.id} key={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
          </label>
          <img src={d.image} alt={d.name} />
          <h3>{d.name}</h3>
          <p>{d.description}</p>
          <Link className="textlink" to={"/destinations/" + d.id}>
            View {data.packages.filter((p) => p.destinationId === d.id).length}{" "}
            itineraries
          </Link>
        </div>
      )}
    </div>
  );
}
