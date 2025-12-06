// @ts-check
import { defineConfig } from "astro/config";

import sitemap from "@astrojs/sitemap";

import icon from "astro-icon";

import glsl from "vite-plugin-glsl";

// https://astro.build/config
export default defineConfig({
  site: "https://website.com",
  server: {
    port: 3000,
  },

  integrations: [sitemap(), icon()],

  vite: {
    // @ts-ignore
    plugins: [glsl()],
  },
});
