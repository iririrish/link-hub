import {
  Globe, Briefcase, Layers, Calculator, Wrench, Code2, Rocket, Heart,
  Star, Camera, Music, Gamepad2, BookOpen, Palette, Sparkles, Folder,
} from "lucide-react";

export const ICONS = {
  globe: Globe, briefcase: Briefcase, layers: Layers, calculator: Calculator,
  wrench: Wrench, code: Code2, rocket: Rocket, heart: Heart, star: Star,
  camera: Camera, music: Music, gamepad: Gamepad2, book: BookOpen,
  palette: Palette, sparkles: Sparkles, folder: Folder,
};
export const iconFor = (key) => ICONS[key] || Globe;

export function TikTokIcon({ size = 20 }) {
  // Lucide has no TikTok icon, so this is a simple stroke-style note that matches the others.
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
    </svg>
  );
}

/** Returns a clean http(s) URL, or null if the input is not a usable web address. */
export function normalizeUrl(input) {
  const t = String(input || "").trim();
  if (!t) return null;
  let candidate = t;
  if (!/^https?:\/\//i.test(t)) {
    if (t.includes("://")) return null; // ftp://, javascript:… etc.
    candidate = "https://" + t;
  }
  try {
    const u = new URL(candidate);
    if (!/^https?:$/.test(u.protocol)) return null;
    if (!u.hostname.includes(".") && u.hostname !== "localhost") return null;
    return u.href;
  } catch {
    return null;
  }
}

export function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function isValidData(d) {
  return !!d && typeof d === "object" &&
    d.profile && typeof d.profile === "object" &&
    Array.isArray(d.categories) && d.categories.every((c) => typeof c === "string") &&
    Array.isArray(d.sites) &&
    d.sites.every((s) => s && typeof s.name === "string" && typeof s.url === "string");
}

export const newId = () =>
  (globalThis.crypto?.randomUUID?.() ?? `id-${Date.now()}-${Math.random().toString(36).slice(2)}`);

/**
 * Where a card's preview picture comes from.
 *  site.image = "none"        -> no preview (gradient + icon only)
 *  site.image = "shots/a.png" -> your own picture, placed in the repo's public/ folder
 *  site.image = "https://..." -> any image address
 *  site.image empty           -> automatic screenshot of the page (WordPress mShots, free, no key)
 */
export function previewSrc(site, href) {
  const img = String(site.image || "").trim();
  if (img.toLowerCase() === "none") return null;
  if (img) {
    return /^https?:\/\//i.test(img) ? img : import.meta.env.BASE_URL + img.replace(/^\/+/, "");
  }
  if (!/^https?:\/\//i.test(href)) return null;
  return `https://s0.wp.com/mshots/v1/${encodeURIComponent(href)}?w=600&h=800`;
}

/** Turns a PIN into a SHA-256 hash so the PIN itself is never stored in the code. */
export async function hashPin(pin) {
  const data = new TextEncoder().encode("link-hub:v1:" + pin);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
