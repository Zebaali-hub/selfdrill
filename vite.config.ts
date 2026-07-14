import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// GitHub Pages project-site base path: https://<user>.github.io/selfdrill/
export default defineConfig({
  base: "/selfdrill/",
  plugins: [react()],
});
