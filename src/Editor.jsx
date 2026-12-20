import { useEffect, useRef, useState } from "react";
import { X, Plus, Pencil, Trash2, Star, Download, Upload, Copy, RotateCcw } from "lucide-react";
import { ICONS, iconFor, normalizeUrl, newId, isValidData, hashPin } from "./lib.jsx";

const EMPTY = { id: null, name: "", description: "", url: "", category: "", icon: "globe", featured: false, image: "" };

function download(filename, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function Editor({ data, isLocal, saveError, onChange, onReset, onClose }) {
  const [tab, setTab] = useState("sites");
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const fileRef = useRef(null);
  const [pinInput, setPinInput] = useState("");
  const [pinLine, setPinLine] = useState("");

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const { profile, categories, sites } = data;
  const setProfile = (patch) => onChange({ ...data, profile: { ...profile, ...patch } });
  const setSocial = (k, v) => setProfile({ socials: { ...profile.socials, [k]: v } });

  function startForm(site) {
    setError("");
    setForm(site ? { ...site } : { ...EMPTY, category: categories[0] || "Others" });
  }
  function submitForm(e) {
    e.preventDefault();
    const url = normalizeUrl(form.url);
    if (!form.name.trim()) return setError("Add a name for this website.");
    if (!url) return setError("Enter a valid web address, like https://example.com.");
    const site = { ...form, name: form.name.trim(), description: form.description.trim(), url };
    const exists = form.id && sites.some((s) => s.id === form.id);
    const next = exists
      ? sites.map((s) => (s.id === form.id ? site : s))
      : [...sites, { ...site, id: newId() }];
    onChange({ ...data, sites: next });
    setForm(null);
    setError("");
  }
  function remove(site) {
    if (window.confirm(`Delete “${site.name}”?`)) {
      onChange({ ...data, sites: sites.filter((s) => s.id !== site.id) });
    }
  }

  const dataFileText = () => `export const siteData = ${JSON.stringify(data, null, 2)};\n`;

  async function copyDataFile() {
    try {
      await navigator.clipboard.writeText(dataFileText());
      setNote("Copied. Paste it over the contents of src/data/siteData.js on GitHub.");
    } catch {
      setNote("Couldn’t copy automatically. Use “Download siteData.js” instead.");
    }
  }
  async function makePinLine() {
    if (pinInput.length < 4) return setNote("Use at least 4 characters. Longer is safer.");
    try {
      setPinLine(`export const PIN_HASH = "${await hashPin(pinInput)}";`);
      setNote("");
    } catch {
      setNote("This browser can’t create the PIN line. Open the site over https.");
    }
  }
  async function copyPinLine() {
    try { await navigator.clipboard.writeText(pinLine); setNote("Copied. Paste it into src/data/access.js on GitHub and commit."); }
    catch { setNote("Couldn’t copy. Select the line and copy it by hand."); }
  }
  function importFile(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!isValidData(parsed)) throw new Error("bad shape");
        onChange({ profile: parsed.profile, categories: parsed.categories, sites: parsed.sites });
        setNote("Backup imported.");
      } catch {
        setNote("That file isn’t a valid backup. Choose a JSON file exported from this editor.");
      }
    };
    reader.readAsText(file);
  }

  const field = (label, key, props = {}) => (
    <label className="field">
      <span>{label}</span>
      <input value={profile[key] ?? ""} onChange={(e) => setProfile({ [key]: e.target.value })} {...props} />
    </label>
  );

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-label="Local editor">
        <div className="drawer-head">
          <div>
            <h2>Local editor</h2>
            <p>Edits are saved in this browser only. To publish them for everyone, use the Backup tab.</p>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close editor"><X size={20} /></button>
        </div>

        <div className="tabs" role="tablist">
          {[["sites", "Websites"], ["profile", "Profile"], ["backup", "Backup & publish"]].map(([k, l]) => (
            <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{l}</button>
          ))}
        </div>

        {saveError && <p className="msg err">This browser blocked saving. Your edits will be lost when you close the page.</p>}

        <div className="drawer-body">
          {tab === "sites" && (form ? (
            <form className="form" onSubmit={submitForm}>
              <h3>{form.id ? "Edit website" : "Add website"}</h3>
              <label className="field"><span>Name</span>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoFocus /></label>
              <label className="field"><span>Description</span>
                <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
              <label className="field"><span>Website address</span>
                <input value={form.url} placeholder="https://example.com" inputMode="url"
                  onChange={(e) => setForm({ ...form, url: e.target.value })} /></label>
              <label className="field"><span>Preview image (optional)</span>
                <input value={form.image || ""} placeholder="blank = auto screenshot · none = no preview"
                  onChange={(e) => setForm({ ...form, image: e.target.value })} /></label>
              <label className="field"><span>Category</span>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {categories.map((c) => <option key={c}>{c}</option>)}
                </select></label>
              <div className="field"><span>Icon</span>
                <div className="icons">
                  {Object.keys(ICONS).map((k) => {
                    const I = iconFor(k);
                    return (
                      <button type="button" key={k} title={k} aria-label={k} aria-pressed={form.icon === k}
                        className={form.icon === k ? "on" : ""} onClick={() => setForm({ ...form, icon: k })}>
                        <I size={20} />
                      </button>
                    );
                  })}
                </div></div>
              <label className="check">
                <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />
                Mark as featured
              </label>
              {error && <p className="msg err">{error}</p>}
              <div className="row">
                <button type="submit" className="primary">Save website</button>
                <button type="button" className="ghost" onClick={() => { setForm(null); setError(""); }}>Cancel</button>
              </div>
            </form>
          ) : (
            <>
              <button className="primary full" onClick={() => startForm(null)}><Plus size={18} /> Add website</button>
              <ul className="list">
                {sites.map((s) => {
                  const I = iconFor(s.icon);
                  return (
                    <li key={s.id}>
                      <span className="li-icon"><I size={18} /></span>
                      <span className="li-text"><strong>{s.name}{s.featured && <Star size={12} fill="currentColor" />}</strong><small>{s.category}</small></span>
                      <button className="icon-btn" onClick={() => startForm(s)} aria-label={`Edit ${s.name}`}><Pencil size={16} /></button>
                      <button className="icon-btn danger" onClick={() => remove(s)} aria-label={`Delete ${s.name}`}><Trash2 size={16} /></button>
                    </li>
                  );
                })}
                {sites.length === 0 && <li className="none">No websites yet. Add your first one.</li>}
              </ul>
            </>
          ))}

          {tab === "profile" && (
            <div className="form">
              {field("Display name", "displayName")}
              {field("Username", "username")}
              <label className="field"><span>Bio</span>
                <textarea rows={3} value={profile.bio ?? ""} onChange={(e) => setProfile({ bio: e.target.value })} /></label>
              {field("Avatar initials (up to 3)", "initials", { maxLength: 3 })}
              {field("Banner heading", "bannerHeading")}
              {field("Banner subtitle", "bannerSubtitle")}
              <h3>Social links</h3>
              {["facebook", "instagram", "tiktok", "youtube", "linkedin", "github"].map((k) => (
                <label className="field" key={k}><span>{k[0].toUpperCase() + k.slice(1)} URL</span>
                  <input value={profile.socials?.[k] ?? ""} placeholder="https://…" inputMode="url"
                    onChange={(e) => setSocial(k, e.target.value)} /></label>
              ))}
              <p className="hint">Leave a social link empty to hide its icon.</p>
            </div>
          )}

          {tab === "backup" && (
            <div className="form">
              <p className="hint">
                {isLocal ? "You have local edits in this browser. Visitors do not see them yet." : "No local edits. You’re looking at the published version."}
              </p>

              <h3>Publish to everyone</h3>
              <ol className="steps">
                <li>Download or copy siteData.js below.</li>
                <li>On GitHub, replace <code>src/data/siteData.js</code> with it and commit.</li>
                <li>GitHub Actions redeploys, and everyone sees the update in a minute or two.</li>
              </ol>
              <div className="row">
                <button className="primary" onClick={() => download("siteData.js", dataFileText(), "text/javascript")}><Download size={16} /> Download siteData.js</button>
                <button className="ghost" onClick={copyDataFile}><Copy size={16} /> Copy</button>
              </div>

              <h3>Backup (JSON)</h3>
              <div className="row">
                <button className="ghost" onClick={() => download("link-hub-backup.json", JSON.stringify(data, null, 2), "application/json")}><Download size={16} /> Export JSON</button>
                <button className="ghost" onClick={() => fileRef.current?.click()}><Upload size={16} /> Import JSON</button>
                <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={importFile} />
              </div>

              <h3>Site PIN</h3>
              <p className="hint">Type a PIN, then paste the line it gives you into <code>src/data/access.js</code> and commit. This is a casual lock only, so never put secrets on this site.</p>
              <div className="row">
                <input className="pin-input" type="password" autoComplete="off" value={pinInput} placeholder="New PIN"
                  onChange={(e) => { setPinInput(e.target.value); setPinLine(""); }} />
                <button className="ghost" onClick={makePinLine}>Make PIN line</button>
              </div>
              {pinLine && (
                <>
                  <code className="pin-line">{pinLine}</code>
                  <button className="ghost" onClick={copyPinLine}><Copy size={16} /> Copy line</button>
                </>
              )}

              <h3>Start over</h3>
              <button className="ghost danger-text" disabled={!isLocal}
                onClick={() => window.confirm("Discard your local edits and show the published version?") && onReset()}>
                <RotateCcw size={16} /> Discard local edits
              </button>
              {note && <p className="msg" role="status">{note}</p>}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
