import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// On GitHub Pages the site lives at https://USER.github.io/REPO/, so assets need
// the "/REPO/" prefix. The deploy workflow sets VITE_BASE automatically.
// Locally (npm run dev / build) it falls back to "./", which works anywhere.
export default defineConfig({
  base: process.env.VITE_BASE || "./",
  plugins: [react()],
});
