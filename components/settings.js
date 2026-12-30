import { useState } from "react";

async function enablePush() {
  if (!("serviceWorker" in navigator) || !("PushManager" in window))
    return false;
  if ((await Notification.requestPermission()) !== "granted") return false;
  await navigator.serviceWorker.register("/sw.js");
  const registration = await navigator.serviceWorker.ready;
  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: process.env.NEXT_PUBLIC_VAPID_KEY,
  });
  const res = await fetch("/api/subscribe", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(subscription),
  });
  return res.ok;
}

const post = (url, body) =>
  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

export function Settings() {
  const [open, setOpen] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [mode, setMode] = useState("login");
  const [account, setAccount] = useState({ email: "", password: "" });
  const [form, setForm] = useState({ maxAqi: "", maxPm25: "" });
  const [message, setMessage] = useState("");

  async function show() {
    setOpen(true);
    setMessage("");
    const res = await fetch("/api/settings");
    setLoggedIn(res.ok);
    if (res.ok) {
      const data = await res.json();
      setForm({ maxAqi: data.maxAqi ?? "", maxPm25: data.maxPm25 ?? "" });
    } else if (res.status !== 401) setMessage("Could not load settings.");
  }

  async function authenticate(e) {
    e.preventDefault();
    const res = await post("/api/auth", { action: mode, ...account });
    if (res.ok) return window.location.reload();
    setMessage(
      (await res.json().catch(() => ({}))).error ?? "Something went wrong.",
    );
  }

  async function save(e) {
    e.preventDefault();
    const push = await enablePush().catch(() => false);
    const res = await post("/api/settings", form);
    setMessage(
      !res.ok
        ? "Could not save."
        : push
          ? "Saved."
          : "Saved, but notifications are off.",
    );
  }

  async function logout() {
    const registration = await navigator.serviceWorker?.getRegistration();
    const subscription = await registration?.pushManager.getSubscription();
    await subscription?.unsubscribe();
    await post("/api/auth", { action: "logout" });
    window.location.reload();
  }

  const input = (label, type, values, setValues, name) => (
    <label className="field">
      <span>{label}</span>
      <input
        type={type}
        value={values[name]}
        onChange={(e) => setValues({ ...values, [name]: e.target.value })}
      />
    </label>
  );

  return (
    <>
      <button className="menu" onClick={show} aria-label="Settings">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          stroke="#333"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <path d="M4 7h16M4 12h11M4 17h7" />
        </svg>
      </button>
      {open && <div className="backdrop" onClick={() => setOpen(false)} />}
      <div className={`drawer ${open ? "open" : ""}`}>
        <button type="button" className="close" onClick={() => setOpen(false)}>
          ✕
        </button>
        {loggedIn ? (
          <form onSubmit={save}>
            <h2>Alerts</h2>
            {input(
              "Notify when AQI is above",
              "number",
              form,
              setForm,
              "maxAqi",
            )}
            {input(
              "Notify when PM2.5 is above (µg/m³)",
              "number",
              form,
              setForm,
              "maxPm25",
            )}
            <button type="submit" className="save">
              Save
            </button>
            <button type="button" className="close" onClick={logout}>
              Log out
            </button>
          </form>
        ) : (
          <form onSubmit={authenticate}>
            <h2>{mode === "login" ? "Log in" : "Sign up"}</h2>
            {input("Email", "email", account, setAccount, "email")}
            {input("Password", "password", account, setAccount, "password")}
            <button type="submit" className="save">
              {mode === "login" ? "Log in" : "Sign up"}
            </button>
            <button
              type="button"
              className="close"
              onClick={() => {
                setMode(mode === "login" ? "signup" : "login");
                setMessage("");
              }}
            >
              {mode === "login" ? "Create an account" : "I have an account"}
            </button>
          </form>
        )}
        <p role="status" className="hint">
          {message}
        </p>
      </div>
    </>
  );
}
