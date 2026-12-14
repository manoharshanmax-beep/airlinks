import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  Compass,
  Pause,
  Play,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Search,
  CalendarRange,
  Globe2,
} from "lucide-react";
import { useApp } from "../state";
export default function Hero() {
  const { data, t } = useApp(),
    reduce = useReducedMotion(),
    nav = useNavigate(),
    ref = useRef(null),
    [playing, setPlay] = useState(!reduce),
    [i, set] = useState(0);
  const { scrollY } = useScroll();
  const drift = useTransform(scrollY, [0, 800], [0, 80]);
  const scenes = [
      ...data.banners.map((b) => ({
        name: b.title,
        country: b.subtitle,
        image: b.image,
        custom: b,
      })),
      {
        name: "Mountain valley",
        country: "Iceland",
        image: "/media/iceland-hero.webp",
        video: "/media/iceland-hero.mp4",
      },
      { name: "Ubud, Bali", country: "Indonesia", image: "/media/bali.webp" },
      { name: "Tokyo", country: "Japan", image: "/media/tokyo.webp" },
    ],
    s = scenes[i % scenes.length];
  useEffect(() => {
    if (!ref.current) return;
    if (playing && !reduce) ref.current.play().catch(() => setPlay(false));
    else ref.current.pause();
  }, [playing, i, reduce]);
  const move = (n) => set((i + n + scenes.length) % scenes.length);
  return (
    <>
      <section className="hero">
        <motion.div
          key={s.image} className="heromedia"
          initial={reduce?false:{scale:1.07,opacity:0.4}} animate={{scale:1,opacity:1}} transition={{duration:1.1,ease:"easeOut"}}
          style={{
            backgroundImage: "url(" + s.image + ")",
            y: reduce ? 0 : drift,
          }}
        >
          {s.video && !reduce && (
            <video
              ref={ref}
              muted
              loop
              playsInline
              preload="metadata"
              poster={s.image}
              src={s.video}
            />
          )}
        </motion.div>
        <div className="cloudmist" aria-hidden="true" />
        <div className="herofade" />
        <div className="wrap herowrap">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="herocopy"
          >
            <span className="eyebrow">
              <i />
              {t("THE AIRLINKS COLLECTION", "ஏர்லிங்க்ஸ் பயணத் தொகுப்பு")}
            </span>
            <h1>
              {s.custom ? s.name : t("Beyond the", "வழக்கத்தைத்")}
              <em>{s.custom ? s.country : t("ordinary.", "தாண்டி.")}</em>
            </h1>
            <p>
              {s.custom?.description ||
                t(
                  "Remarkable destinations. Personalised journeys.",
                  "சிறப்பான இடங்கள். உங்களுக்கான பயணங்கள்.",
                )}
              <br />
              {!s.custom &&
                t(
                  "Discover the world, with Airlinks by your side.",
                  "ஏர்லிங்க்ஸுடன் உலகைக் கண்டறியுங்கள்.",
                )}
            </p>
            <div className="heroactions">
              <Link className="pill lime" to="/custom-booking">
                <Compass size={17} />
                {t("Design your trip", "பயணத்தைத் திட்டமிடுங்கள்")}
              </Link>
              {s.video && !reduce && (
                <button className="film" onClick={() => setPlay(!playing)}>
                  <b>{playing ? <Pause size={12} /> : <Play size={12} />}</b>
                  {playing ? "Pause film" : "Play film"}
                </button>
              )}
            </div>
          </motion.div>
          <div className="locator">
            <div className="sceneStrip">{scenes.map((scene,n)=><button type="button" key={scene.image+n} aria-label={"Show "+scene.name} aria-pressed={n===i} onClick={()=>set(n)}><img src={scene.image} alt=""/></button>)}</div>
            <div className="loc" key={s.name}>
              <MapPin size={18} />
              <div>
                <small>ON LOCATION</small>
                <strong>
                  {s.name}, {s.country}
                </strong>
              </div>
            </div>
            <div className="scenes">
              <button onClick={() => move(-1)} aria-label="Previous scene">
                <ChevronLeft size={16} />
              </button>
              <span>
                {String(i + 1).padStart(2, "0")} <i>/</i>{" "}
                {String(scenes.length).padStart(2, "0")}
              </span>
              <button onClick={() => move(1)} aria-label="Next scene">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </section>
      <div className="wrap searchwrap">
        <div className="travelBar"><Link to="/packages">Tour packages</Link><Link to="/custom-booking?flight=1">Flights</Link><Link to="/hotels">Hotels</Link><Link to="/visa">Visas</Link></div>
        <form
          className="discovery"
          onSubmit={(e) => {
            e.preventDefault();
            const q = new URLSearchParams();
            for (const [k, v] of new FormData(e.currentTarget))
              if (v) q.set(k, v);
            nav("/packages?" + q);
          }}
        >
          <label>
            <MapPin />
            <span>
              <b>{t("Destination", "இலக்கு")}</b>
              <input
                name="q"
                placeholder={t("Where to?", "எங்கே செல்ல?")}
                list="suggest"
              />
              <datalist id="suggest">
                {data.destinations.map((d) => (
                  <option key={d.id} value={d.name} />
                ))}
              </datalist>
            </span>
          </label>
          <label>
            <Globe2 />
            <span>
              <b>{t("Trip type", "பயண வகை")}</b>
              <select name="type">
                <option value="">All trip types</option>
                <option>Domestic</option>
                <option>International</option>
              </select>
            </span>
          </label>
          <label>
            <CalendarRange />
            <span>
              <b>{t("Duration", "காலம்")}</b>
              <select name="duration">
                <option value="">Any duration</option>
                <option value="short">Up to 5 nights</option>
                <option value="medium">6–9 nights</option>
                <option value="long">10+ nights</option>
              </select>
            </span>
          </label>
          <button className="pill primary">
            <Search size={17} />
            {t("Find my trip", "பயணத்தைத் தேடு")}
          </button>
        </form>
      </div>
    </>
  );
}
