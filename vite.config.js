import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Relative base ("./") makes the build work on GitHub Pages project sites
// (https://USER.github.io/REPO/) without hardcoding the repo name, and also
// works at a custom domain or the repo root. No client-side routing is used.
export default defineConfig({
  base: "./",
  plugins: [react()],
});
