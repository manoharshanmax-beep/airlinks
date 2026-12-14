import {packageFlight} from "../routes";
import {rupees} from "../demo";
import {Plane} from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  Compass,
  Menu,
  Globe2,
  ChevronDown,
  MoveUpRight,
  Heart,
  MapPin,
  CalendarDays,
  MessageCircle,
  X,
} from "lucide-react";
import { useApp } from "../state";
import company from "../data/company.json";
export function Brand() {
  return (
    <Link className="brand" to="/">
      <img src={company.logo} alt="" />
      Airlinks<span>.</span>
    </Link>
  );
}
export function Header() {
  const { session, t, lang, setLang, currency, setCurrency, theme, setTheme } = useApp(),
    loc = useLocation(),
    [panel, set] = useState(""),
    ref = useRef(null);
  useEffect(() => {
    set("");
  }, [loc.key]);
  useEffect(() => {
    const close = (e) => {
      if (
        e.key === "Escape" ||
        (e.type === "pointerdown" && !ref.current?.contains(e.target))
      )
        set("");
    };
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", close);
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", close);
    };
  }, []);
  const links = [
      ["/", t("Home", "முகப்பு")],
      ["/destinations", t("Destinations", "இடங்கள்")],
      ["/packages", t("Tour packages", "சுற்றுலா")],
      ["/about", t("About us", "எங்களைப் பற்றி")],
    ],
    menu = [
      ["/custom-booking", "Custom booking"],
      ["/planner", "Trip planner"],
      ["/custom-booking?flight=1","Flight prices"],
      ["/custom-booking?train=1","Train fares"],
      ["/custom-booking?ferry=1","Ships & ferries"],
      ["/flights", "Flight enquiries"],
      ["/hotels", "Hotel enquiries"],
      ["/visa", "Visa assistance"],
      ["/domestic", "Domestic tours"],
      ["/international", "International tours"],
      ["/gallery", "Gallery"],
      ["/contact", "Contact us"],
    ];
  const trigger = (k) => set(k === panel ? "" : k);
  return (
    <header ref={ref} className={loc.pathname === "/" ? "over" : ""}>
      <div className="wrap nav">
        <Brand />
        <nav>
          {links.map(([u, l]) => (
            <NavLink end to={u} key={u}>
              {l}
            </NavLink>
          ))}
          <button onClick={() => trigger("services")}>
            Services <ChevronDown size={13} />
          </button>
        </nav>
        <style>{`@media(max-width:560px){.navright.demo .pill{display:none}} @media(min-width:901px) and (max-width:1100px){.navright.demo .pill{display:none}}`}</style>
        <div className={session.mode==="demo"?"navright demo":"navright"}>
          {session.mode==="demo" && <Link style={{fontSize:14,fontWeight:700}} to={session.user?"/bookings":"/login"}>{session.user?"My trips":"Demo login"}</Link>}
          <button
            className="locale"
            onClick={() => trigger("settings")}
            aria-label="Language, currency and account"
          >
            <Globe2 size={16} />
            {lang}
            <ChevronDown size={12} />
          </button>
          <Link className="pill lime" to="/custom-booking">
            <Compass size={16} />
            {t("Custom booking", "தனிப்பயன் முன்பதிவு")}
          </Link>
          <button
            className="menubtn"
            aria-label="Main menu"
            onClick={() => trigger("menu")}
          >
            {panel === "menu" ? <X /> : <Menu />}
          </button>
        </div>
        {panel && (
          <div className="dropdown">
            {panel === "settings" ? (
              <>
                <label>
                  Language
                  <select
                    value={lang}
                    onChange={(e) => setLang(e.target.value)}
                  >
                    <option>EN</option>
                    <option>தமிழ்</option>
                  </select>
                </label>
                <label>
                  Currency
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                  >
                    {["USD", "INR", "EUR", "GBP"].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>
                <button
                  onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                >
                  {theme === "dark" ? "Light" : "Dark"} mode
                </button>
                {[
                  ["/login", "Traveller account"],
                  ["/bookings", "My bookings"],
                  ["/saved", "Saved places"],
                  ["/admin", "Admin dashboard"],
                ].map(([u, l]) => (
                  <Link key={u} to={u}>
                    {l}
                  </Link>
                ))}
              </>
            ) : (
              <>
                {(panel === "menu" ? [...links, ...menu] : menu).map(
                  ([u, l]) => (
                    <Link key={u} to={u}>
                      {l}
                    </Link>
                  ),
                )}
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
export function Footer() {
  const { session } = useApp();
  return (
    <footer>
      <div className="wrap footgrid">
        <div>
          <Brand />
          <p>
            Flights, stays and journeys
            <br />
            planned around you.
          </p>
        </div>
        {[
          [
            "Explore",
            [
              ["Destinations", "destinations"],
              ["Domestic tours", "domestic"],
              ["International tours", "international"],
              ["Gallery", "gallery"],
            ],
          ],
          [
            "Travel services",
            [
              ["Custom booking", "custom-booking"],
              ["Trip planner", "planner"],
              ["Flights", "flights"],
              ["Hotels", "hotels"],
              ["Visa assistance", "visa"],
            ],
          ],
          [
            "Airlinks",
            [
              ["About us", "about"],
              ["Contact us", "contact"],
              ["My bookings", "bookings"],
              ["Admin dashboard", "admin"],
            ],
          ],
        ].map(([h, a]) => (
          <section key={h}>
            <h3>{h}</h3>
            {a.map(([l, u]) => (
              <Link to={"/" + u} key={u}>
                {l}
              </Link>
            ))}
          </section>
        ))}
      </div>
      <div className="wrap footend">
        © {new Date().getFullYear()} Airlinks{" "}
        <a href={"mailto:" + company.email}>{company.email}</a>
      </div>
      {session.whatsapp && (
        <a
          className="whatsapp"
          href={"https://wa.me/" + session.whatsapp}
          aria-label="WhatsApp enquiry"
        >
          <MessageCircle />
        </a>
      )}
    </footer>
  );
}
export function Heading({ k, title, link, to }) {
  return (
    <div className="heading">
      <div>
        <span className="eyebrow">
          <i />
          {k}
        </span>
        <h2>{title}</h2>
      </div>
      {link && (
        <Link className="textlink" to={to}>
          {link}
          <MoveUpRight size={17} />
        </Link>
      )}
    </div>
  );
}
export function Page({ title, desc, image, children }) {
  useEffect(() => {
    document.title = title + " | Airlinks";
    if (desc) document.querySelector("meta[name=description]").content = desc;
  }, [title, desc]);
  return (
    <main id="main">
      <section
        className={"pagehead " + (image ? "photo" : "")}
        style={
          image
            ? {
                backgroundImage:
                  "linear-gradient(90deg,#0d211be6,#0c211829),url(" +
                  image +
                  ")",
              }
            : {}
        }
      >
        <div className="wrap">
          <small>
            <Link to="/">Home</Link> / {title}
          </small>
          <h1>{title}</h1>
          {desc && <p>{desc}</p>}
        </div>
      </section>
      <div className="wrap pagebody">{children}</div>
    </main>
  );
}
export function Destination({ d }) {
  const air=packageFlight(d.id);
  const { heart, saved } = useApp();
  return (
    <article className="dest">
      <Link to={"/destinations/" + d.id}>
        <img src={d.image} alt={d.name + ", " + d.country} loading="lazy" />
        <span className="gradient" />
        <span className="tag">{d.region}</span>
        <div className="caption">
          <small>
            <MapPin size={13} />
            {d.country}
          </small>
          <h3>{d.name}</h3>
          {air && <div className="destFare"><span><Plane size={13}/> Chennai · one way</span><b>{rupees(air.price)} <small>sample</small></b></div>}
        </div>
      </Link>
      <button
        className={"heart " + (saved.includes(d.id) ? "on" : "")}
        aria-label={"Save " + d.name}
        aria-pressed={saved.includes(d.id)}
        onClick={() => heart(d.id)}
      >
        <Heart size={17} />
      </button>
    </article>
  );
}
export const duration = (p) =>
  [p.days && p.days + " days", p.nights && p.nights + " nights"]
    .filter(Boolean)
    .join(" · ") || "Flexible duration";
export function Package({ p }) {
  const { price, data } = useApp();
  return (
    <Link className="pack" to={"/packages/" + p.id}>
      <div className="packpic">
        <img
          loading="lazy"
          src={
            p.images?.[0] ||
            data.destinations.find((x) => x.id === p.destinationId)?.image ||
            "/media/iceland-hero.webp"
          }
          alt={p.destination}
        />
        <span className="tag">{p.style}</span>
      </div>
      <div className="packbody">
        <small>
          <MapPin size={13} />
          {p.destination}
        </small>
        <h3>{p.title}</h3>
        <p>{p.description}</p>
        <div className="packbottom">
          <small>
            <CalendarDays size={14} />
            {duration(p)}
          </small>
          <b>{price(p)}</b>
        </div>
      </div>
    </Link>
  );
}
export function Empty({ title, children, to, label }) {
  return (
    <div className="empty">
      <h3>{title}</h3>
      <p>{children}</p>
      {to && (
        <Link className="pill primary" to={to}>
          {label}
        </Link>
      )}
    </div>
  );
}
export function download(name, data, mime = "text/plain") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([data], { type: mime + ";charset=utf-8" }),
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 500);
}
