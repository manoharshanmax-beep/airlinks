import React, { lazy, Suspense, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useLocation,
} from "react-router-dom";

import { Provider, useApp } from "./state";
import { Header, Footer, Page } from "./components/Shared";
import Home from "./pages/Home";
import "./styles/base.css";
import "./styles/pages.css";
import "./styles/premium.css";
const pages = import.meta.glob(["./pages/*.jsx", "!./pages/Home.jsx"]);
const routes = [
  ["about", "About"],
  ["destinations", "Destinations"],
  ["destinations/:id", "DestinationDetails"],
  ["packages", "Packages"],
  ["packages/:id", "PackageDetails"],
  ["domestic", "Domestic"],
  ["international", "International"],
  ["flights", "Flights"],
  ["hotels", "Hotels"],
  ["visa", "Visa"],
  ["custom-booking", "Custom"],
  ["planner", "Planner"],
  ["contact", "Contact"],
  ["gallery", "Gallery"],
  ["login", "Login"],
  ["bookings", "Bookings"],
  ["saved", "Saved"],
  ["compare", "Compare"],
  ["admin", "Admin"],
].map(([url, n]) => [url, lazy(pages["./pages/" + n + ".jsx"])]);
function App() {
  const l = useLocation(),
    { error } = useApp();
  useEffect(() => {
    const loader=document.getElementById("arrival");
    if(loader){loader.classList.add("landed");setTimeout(()=>loader.remove(),320);}
    window.scrollTo({ top: 0, behavior: "instant" });
    if (l.pathname === "/") document.title = "Airlinks • Travel Smarter";
  }, [l.pathname]);
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      {error && (
        <p className="wrap" role="alert">
          {error} Showing the available travel catalogue.
        </p>
      )}
      <div key={l.pathname+l.search} className="pageEnter">
        <Suspense fallback={<div className="routeLoad" role="status"><img src="/media/airlinks-logo.svg" alt=""/>Loading your journey…</div>}>
          <Routes>
            <Route path="/" element={<Home />} />
            {routes.map(([u, C]) => (
              <Route key={u} path={u} element={<C />} />
            ))}
            <Route
              path="*"
              element={
                <Page title="Page unavailable">
                  <Link className="pill primary" to="/">
                    Return home
                  </Link>
                </Page>
              }
            />
          </Routes>
        </Suspense>
      </div>
      <Footer />
    </>
  );
}
createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <Provider>
      <App />
    </Provider>
  </BrowserRouter>,
);
