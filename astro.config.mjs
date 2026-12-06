import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://small2cats.github.io",
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
  },
});
