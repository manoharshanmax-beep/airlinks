import React, { useState } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { Page } from "../components/Shared";
import { useApp, api, supa } from "../state";
export default function Login() {
  const { session, identify, ready, error } = useApp(),
    [p] = useSearchParams(),
    nav = useNavigate(),
    [reg, set] = useState(p.get("register") === "1"),
    [msg, note] = useState(""),
    [busy, lock] = useState(false),
    n = p.get("next"),
    next = n && /^\/(?!\/)/.test(n) && !n.includes("\\") ? n : "/bookings";
  const demo = session.mode === "demo";
  async function submit(e) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    lock(true);
    note("");
    try {
      if (session.mode === "supabase") {
        const c = await supa();
        if (!c) throw Error("Configure the Supabase browser settings.");
        const r = reg
          ? await c.auth.signUp({
              ...f,
              options: { emailRedirectTo: location.origin + "/login" },
            })
          : await c.auth.signInWithPassword(f);
        if (r.error) throw r.error;
        if (!r.data.session) {
          note("Check your email to confirm registration, then sign in.");
          return;
        }
      } else await api("auth/" + (!demo && reg ? "register" : "login"), "POST", f);
      await identify();
      nav(next);
    } catch (e) {
      note(e.message);
    } finally {
      lock(false);
    }
  }
  async function logout() {
    try {
      if (session.mode === "sites") {
        location.href = "/signout-with-chatgpt?return_to=/";
        return;
      }
      if (session.mode === "supabase") await (await supa()).auth.signOut();
      else await api("auth/logout", "POST", {});
      await identify();
    } catch (e) {
      note(e.message);
    }
  }
  return (
    <Page title="Traveller account" image="/media/paris.webp">
      <div className="panel auth">
        {!ready ? (
          <div className="skeleton" />
        ) : session.user ? (
          <>
            <h2>Your account</h2>
            <p>{session.user.email}</p>
            <div className="actions">
              <Link className="pill primary" to={next}>
                Continue
              </Link>
              <button onClick={logout}>Sign out</button>
            </div>
          </>
        ) : session.mode === "sites" ? (
          <>
            <h2>Welcome to Airlinks</h2>
            <p>Sign in to save destinations and track your travel requests.</p>
            <a
              className="pill primary"
              target="_top"
              href={
                "/signin-with-chatgpt?return_to=" + encodeURIComponent(next)
              }
            >
              Continue with ChatGPT
            </a>
          </>
        ) : session.mode ? (
          <>
            <h2>{demo ? "Try a demo trip" : reg ? "Create an account" : "Welcome back."}</h2>
            {demo && <p>Use the prefilled login. Demo trips stay in this browser, visible to anyone using it. Use fictional details only.</p>}
            <form onSubmit={submit}>
              <label>
                Email
                <input
                  name="email" defaultValue={demo ? "demo@airlinks.example" : ""}
                  type="email"
                  required
                  autoComplete="email"
                />
              </label>
              <label>
                Password
                <input
                  type="password"
                  name="password" defaultValue={demo ? "Travel1234" : ""}
                  required
                  minLength={10}
                  maxLength={128}
                  autoComplete={reg ? "new-password" : "current-password"}
                />
              </label>
              <button disabled={busy} className="pill primary">
                {busy ? "Please wait…" : demo ? "Sign in to demo" : reg ? "Register" : "Sign in"}
              </button>
            </form>
            {!demo && <button className="quiet" onClick={() => set(!reg)}>
              {reg ? "Already registered? Sign in" : "Create an account"}
            </button>}
          </>
        ) : (
          <p role="alert">{error || "Account service unavailable."}</p>
        )}
        {msg && <p role="status">{msg}</p>}
      </div>
    </Page>
  );
}
