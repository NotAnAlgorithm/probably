import { env } from "node:process";
import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./browser",
  testMatch: "**/*.pw.ts",
  timeout: 90000,
  expect: { timeout: 4000 },
  use: {
    baseURL: "http://127.0.0.1:4193/probably/",

    actionTimeout: 5000,
    launchOptions: { executablePath: env.CHROMIUM_PATH },
  },
  webServer: {
    command:
      "npm run build && npm run preview -- --host 127.0.0.1 --port 4193 --strictPort",
    url: "http://127.0.0.1:4193/probably/",
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1280, height: 800 } } },
    {
      name: "phone",
      use: {
        viewport: { width: 375, height: 740 },
        colorScheme: "dark",
        hasTouch: true,
        contextOptions: { reducedMotion: "reduce" },
      },
    },
  ],
});
