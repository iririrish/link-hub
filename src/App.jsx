import { useEffect, useMemo, useState } from "react";
import { Facebook, Instagram, Github, Linkedin, Youtube, Search, ExternalLink, Pencil, Star, X, Info } from "lucide-react";
import { siteData as published } from "./data/siteData.js";
import Editor from "./Editor.jsx";
import { iconFor, TikTokIcon, normalizeUrl, hostOf, isValidData, previewSrc } from "./lib.jsx";

const STORAGE_KEY = "linkhub:local-edits:v1";
const PALETTES = [
  ["#ff3d8b", "#7a2cff"], ["#9b5cff", "#2a1a6e"], ["#ff6bb5", "#5b21b6"],
  ["#d946ef", "#1e1b4b"], ["#fb7185", "#4c1d95"],
];

function loadLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return isValidData(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

const SOCIALS = [
  { key: "facebook", label: "Facebook", Icon: Facebook },
  { key: "instagram", label: "Instagram", Icon: Instagram },
  { key: "tiktok", label: "TikTok", Icon: TikTokIcon },
  { key: "youtube", label: "YouTube", Icon: Youtube },
  { key: "linkedin", label: "LinkedIn", Icon: Linkedin },
  { key: "github", label: "GitHub", Icon: Github },
];

export default function App() {
  const [local, setLocal] = useState(loadLocal);
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(false);
  const [saveError, setSaveError] = useState(false);

  const data = local ?? published;
  const { profile, categories, sites } = data;
  const activeCategory = category === "All" || categories.includes(category) ? category : "All";

  function save(next) {
    setLocal(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setSaveError(false);
    } catch {
      setSaveError(true);
    }
  }
  function resetToPublished() {
    setLocal(null);
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
  }

  useEffect(() => {
    document.title = `${profile.displayName} · My Websites`;
  }, [profile.displayName]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sites.filter((s) => {
      if (activeCategory !== "All" && s.category !== activeCategory) return false;
      if (!q) return true;
      return [s.name, s.description, s.category, hostOf(s.url)].join(" ").toLowerCase().includes(q);
    });
  }, [sites, activeCategory, query]);

  const counts = useMemo(() => {
    const c = { All: sites.length };
    categories.forEach((cat) => (c[cat] = sites.filter((s) => s.category === cat).length));
    return c;
  }, [sites, categories]);

  const socialLinks = SOCIALS.map((s) => ({ ...s, href: normalizeUrl(profile.socials?.[s.key]) })).filter((s) => s.href);
  const featuredCount = sites.filter((s) => s.featured).length;

  return (
    <div className="page">
      {local && (
        <div className="local-bar" role="status">
          <Info size={16} />
          <span>
            Showing your edits saved in this browser. Visitors see the published version.
          </span>
          <button onClick={resetToPublished}>Show published</button>
        </div>
      )}

      <header className="banner">
        <div className="banner-glow" aria-hidden="true" />
        <div className="banner-grid" aria-hidden="true" />
        <div className="banner-text">
          <h1>{profile.bannerHeading}</h1>
          <p>{profile.bannerSubtitle}</p>
        </div>
        <button className="edit-btn" onClick={() => setEditing(true)} aria-label="Open local editor">
          <Pencil size={16} /> Edit
        </button>
      </header>

      <main className="wrap">
        <section className="profile">
          <div className="avatar" aria-hidden="true">{(profile.initials || "?").slice(0, 3)}</div>
          <h2 className="name">{profile.displayName}</h2>
          <p className="username">@{String(profile.username || "").replace(/^@/, "")}</p>
          <p className="bio">{profile.bio}</p>

          <dl className="stats">
            <div><dt>Websites</dt><dd>{sites.length}</dd></div>
            <div><dt>Featured</dt><dd>{featuredCount}</dd></div>
            <div><dt>Socials</dt><dd>{socialLinks.length}</dd></div>
          </dl>

          <nav className="socials" aria-label="Social media">
            {socialLinks.map(({ key, label, Icon, href }) => (
              <a key={key} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}>
                <Icon size={20} />
              </a>
            ))}
          </nav>
        </section>

        <section className="collection" aria-labelledby="coll-title">
          <h3 id="coll-title">My website collection</h3>

          <div className="chips" role="group" aria-label="Filter by category">
            {["All", ...categories].map((c) => (
              <button
                key={c}
                type="button"
                className={"chip" + (c === activeCategory ? " on" : "")}
                aria-pressed={c === activeCategory}
                onClick={() => setCategory(c)}
              >
                {c} <span>{counts[c] ?? 0}</span>
              </button>
            ))}
          </div>

          <label className="search">
            <Search size={18} />
            <input
              type="search"
              placeholder="Search my websites"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} aria-label="Clear search"><X size={16} /></button>
            )}
          </label>

          {visible.length === 0 ? (
            <div className="empty">
              <p>No websites match{query ? ` “${query}”` : ""}{activeCategory !== "All" ? ` in ${activeCategory}` : ""}.</p>
              <button onClick={() => { setQuery(""); setCategory("All"); }}>Show all websites</button>
            </div>
          ) : (
            <ul className="grid">
              {visible.map((s) => {
                const [a, b] = PALETTES[Math.max(0, categories.indexOf(s.category)) % PALETTES.length];
                const href = normalizeUrl(s.url) || "#";
                return <Card key={s.id} site={s} href={href} a={a} b={b} />;
              })}
            </ul>
          )}
        </section>
      </main>

      {editing && (
        <Editor
          data={data}
          published={published}
          isLocal={!!local}
          saveError={saveError}
          onChange={save}
          onReset={resetToPublished}
          onClose={() => setEditing(false)}
        />
      )}
    </div>
  );
}

function Card({ site: s, href, a, b }) {
  const Icon = iconFor(s.icon);
  const src = previewSrc(s, href);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <li>
      <a className="card" href={href} target="_blank" rel="noopener noreferrer"
         style={{ "--a": a, "--b": b }} aria-label={`${s.name} — open website`}>
        {src && !failed && (
          <img className={"shot" + (loaded ? " on" : "")} src={src} alt="" loading="lazy"
               onLoad={() => setLoaded(true)} onError={() => setFailed(true)} />
        )}
        <span className={"card-icon" + (loaded ? " hide" : "")}><Icon size={44} strokeWidth={1.5} /></span>
        {s.featured && <span className="badge"><Star size={12} fill="currentColor" /> Featured</span>}
        <ExternalLink className="ext" size={16} />
        <span className="card-info">
          <strong>{s.name}</strong>
          {s.description && <em>{s.description}</em>}
          <small>{hostOf(href)}</small>
        </span>
      </a>
    </li>
  );
}
