import { useState } from "react";
import { Lock } from "lucide-react";
import { PIN_HASH } from "./data/access.js";
import { hashPin } from "./lib.jsx";

const KEY = "linkhub:unlocked";

function isUnlocked() {
  if (!PIN_HASH) return true;
  try {
    return sessionStorage.getItem(KEY) === PIN_HASH || localStorage.getItem(KEY) === PIN_HASH;
  } catch {
    return false;
  }
}

export default function Gate({ children }) {
  const [ok, setOk] = useState(isUnlocked);
  const [pin, setPin] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (ok) return children;

  async function submit(e) {
    e.preventDefault();
    if (!pin || busy) return;
    setBusy(true);
    setError("");
    try {
      const h = await hashPin(pin);
      if (h === PIN_HASH) {
        try { (remember ? localStorage : sessionStorage).setItem(KEY, PIN_HASH); } catch { /* ignore */ }
        setOk(true);
        return;
      }
      await new Promise((r) => setTimeout(r, 700));
      setError("Wrong PIN. Try again.");
      setPin("");
    } catch {
      setError("This browser can’t check the PIN. Open the site over https.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="lock">
      <form className="lock-card" onSubmit={submit}>
        <span className="lock-icon"><Lock size={26} /></span>
        <h1>Enter PIN</h1>
        <p>This page is private. Type the PIN to continue.</p>
        <input
          type="password"
          autoComplete="off"
          autoFocus
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          placeholder="PIN"
          aria-label="PIN"
          aria-invalid={!!error}
        />
        {error && <p className="lock-err" role="alert">{error}</p>}
        <label className="lock-check">
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
          Remember me on this device
        </label>
        <button type="submit" disabled={busy || !pin}>{busy ? "Checking…" : "Unlock"}</button>
      </form>
    </main>
  );
}
