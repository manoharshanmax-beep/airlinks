import React, { useRef, useState } from "react";
import { Page } from "../components/Shared";
import { useApp } from "../state";
export default function Gallery() {
  const { data } = useApp(),
    ref = useRef(),
    [i, set] = useState(0),
    ds = data.destinations,
    d = ds[i];
  const move = (n) => set((i + n + ds.length) % ds.length);
  return (
    <Page
      title="Travel gallery"
      desc="A photographic journey through the destination collection."
    >
      <div className="gallery">
        {ds.map((d, j) => (
          <button
            key={d.id}
            onClick={() => {
              set(j);
              ref.current.showModal();
            }}
          >
            <img src={d.image} alt={d.name} loading="lazy" />
            <span>
              {d.name} · {d.country}
            </span>
          </button>
        ))}
      </div>
      <dialog
        ref={ref}
        aria-label="Photo viewer"
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") move(-1);
          if (e.key === "ArrowRight") move(1);
        }}
      >
        {d && (
          <>
            <img src={d.image} alt={d.name} />
            <h3>{d.name}</h3>
            <div className="actions">
              <button onClick={() => move(-1)}>Previous</button>
              <button onClick={() => move(1)}>Next</button>
              <button onClick={() => ref.current.close()}>Close</button>
            </div>
          </>
        )}
      </dialog>
    </Page>
  );
}
