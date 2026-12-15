import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // GitHub Pages serves the site under /<repository>/; local runs use the root.
  base: process.env.BASE_PATH ?? "/",
  plugins: [react()],
  test: {
    include: ["src/**/*.test.ts"],
  },
});
