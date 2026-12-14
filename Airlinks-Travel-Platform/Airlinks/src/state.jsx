import React, { createContext, useContext, useEffect, useState } from "react";
import seed from "./data/catalog.json";
let client, demoMode = false;
function history(key, update) {
  const items = JSON.parse(localStorage.getItem(key) || "[]");
  if (!update) return items;
  localStorage.setItem(key, JSON.stringify(update(items).slice(0,50)));
}
export async function supa() {
  if (!import.meta.env.VITE_SUPABASE_URL) return null;
  if (!client) {
    const { createClient } = await import("@supabase/supabase-js");
    client = createClient(
      import.meta.env.VITE_SUPABASE_URL,
      import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
    );
  }
  return client;
}
export async function api(path, method = "GET", v) {
  if (demoMode && method === "GET" && ["requests","saved"].includes(path))
    return history("al-demo-" + path);
  const c = await supa(),
    token = c && (await c.auth.getSession()).data.session?.access_token;
  const r = await fetch("/api/" + path, {
    method,
    headers: {
      ...(token ? { Authorization: "Bearer " + token } : {}),
      ...(v ? { "Content-Type": "application/json" } : {}),
    },
    body: v ? JSON.stringify(v) : undefined,
  });
  const j = await r.json().catch(() => ({ error: "Service unavailable." }));
  if (!r.ok || j.error) throw Error(j.error || "Please retry.");
  if (path === "session") demoMode = j.mode === "demo";
  if (demoMode && path.startsWith("saved/")) {
    const id = path.slice(6);
    history("al-demo-saved", rows => method === "PUT" ? [...new Set([id,...rows])] : rows.filter(x=>x!==id));
  }
  if (j.demo && path === "requests" && method === "POST") {
    const {key,id,created,kind,destination,start,end,adults,children,total,title,status,demo,items,departure,hotel,plan,packageId} = j;
    history("al-demo-requests", rows => [{key,id,created,kind,destination,start,end,adults,children,total,title,status,demo,items,departure,hotel,plan,packageId},...rows.filter(r=>r.key!==key)]);
  }
  return j;
}
const C = createContext(null);
export const useApp = () => useContext(C);
function pref(k, v) {
  const [value, set] = useState(() => {
    try {
      return JSON.parse(localStorage[k]) ?? v;
    } catch {
      return v;
    }
  });
  useEffect(() => {
    localStorage[k] = JSON.stringify(value);
  }, [k, value]);
  return [value, set];
}
export function Provider({ children }) {
  const [data, set] = useState({ banners: [], content: [], ...seed }),
    [session, ss] = useState({ user: null, mode: "" }),
    [error, err] = useState(""),
    [ready, ok] = useState(false),
    [notice, note] = useState("");
  const [lang, setLang] = pref("al-lang", "EN"),
    [currency, setCurrency] = pref("al-currency", "INR"),
    [theme, setTheme] = pref("al-theme", "light"),
    [guest, sg] = pref("al-saved", []),
    [compare, sc] = pref("al-compare", []),
    [member, sm] = useState([]),
    [fx, setFx] = useState(null);
  async function reload() {
    try {
      set(await api("catalog"));
      err("");
    } catch (e) {
      err(e.message);
    }
  }
  async function identify() {
    try {
      const s = await api("session");
      ss(s);
      sm(s.user ? await api("saved") : []);
    } catch (e) {
      err(e.message);
    } finally {
      ok(true);
    }
  }
  useEffect(() => {
    reload();
    identify();
    let last=Date.now();
    const fn = () => {
      if (!document.hidden && Date.now()-last>180000){last=Date.now();reload()}
    };
    window.addEventListener("focus", fn);

    return () => {

      window.removeEventListener("focus", fn);
    };
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.lang = lang === "EN" ? "en" : "ta";
  }, [theme, lang]);
  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => note(""), 3500);
    return () => clearTimeout(id);
  }, [notice]);
  useEffect(() => {
    if (!data.packages.some((p) => p.price != null && p.currency !== currency))
      return;
    fetch("https://api.frankfurter.dev/v1/latest?base=USD")
      .then((r) => r.json())
      .then((r) => r.rates && setFx({ ...r.rates, USD: 1, date: r.date }))
      .catch(() => {});
  }, [currency, data.packages]);
  const saved = session.user ? member : guest;
  async function heart(id) {
    const rm = saved.includes(id);
    try {
      if (session.user) await api("saved/" + id, rm ? "DELETE" : "PUT");
      (session.user ? sm : sg)((a) =>
        rm ? a.filter((x) => x !== id) : [...new Set([...a, id])],
      );
      note(rm ? "Removed from saved places" : "Destination saved");
    } catch (e) {
      note(e.message);
    }
  }
  function toggle(id) {
    if (!compare.includes(id) && compare.length >= 3) {
      note("Compare up to three destinations.");
      return;
    }
    sc((a) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id]));
  }
  function amount(p) {
    if (p.price == null) return null;
    if (p.currency === currency) return p.price;
    return fx?.[currency] && fx[p.currency]
      ? (p.price * fx[currency]) / fx[p.currency]
      : null;
  }
  function price(p) {
    if (p.price == null) return "Price on enquiry";
    const n = amount(p);
    return (
      (session.mode === "demo" ? "Demo · " : "") + (n !== null && currency !== p.currency ? "≈ " : "") +
      new Intl.NumberFormat("en", {
        style: "currency",
        currency: n === null ? p.currency : currency,
        maximumFractionDigits: 0,
      }).format(n ?? p.price)
    );
  }
  const t = (en, ta) => (lang === "தமிழ்" && ta ? ta : en);
  return (
    <C.Provider
      value={{
        data,
        reload,
        session,
        identify,
        error,
        ready,
        notice,
        note,
        lang,
        setLang,
        currency,
        setCurrency,
        theme,
        setTheme,
        saved,
        heart,
        compare,
        toggle,
        t,
        price,
        amount,
        fx,
      }}
    >
      {children}
      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
    </C.Provider>
  );
}
