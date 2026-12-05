import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.mjs",
  fullyParallel: true,
  workers: 2,
  use: {
    baseURL: "http://127.0.0.1:3180",
    launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined },
  },
  webServer: [
    { command: "node tests/fixture.mjs", url: "http://127.0.0.1:3181/health" },
    {
      command:
        "node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3180",
      url: "http://127.0.0.1:3180",
      env: { FIXORA_API_URL: "http://127.0.0.1:3181/api/v1" },
    },
  ],
});
