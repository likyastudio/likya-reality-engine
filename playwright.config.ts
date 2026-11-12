import { defineConfig, devices } from "@playwright/test";
import { config } from "dotenv";

// Fixture settings only: a scratch database, the scripted storyteller and no map provider.
config({ path: ".env.test", override: true, quiet: true });

const baseURL = process.env.APP_URL ?? "http://127.0.0.1:3100";
const port = new URL(baseURL).port || "3100";
// Uses a browser already on the machine by default; set E2E_BROWSER_CHANNEL= (empty) to use Playwright's own Chromium.
const channel = process.env.E2E_BROWSER_CHANNEL ?? "msedge";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [["list"]],
  outputDir: "./test-results",
  use: {
    baseURL,
    trace: "retain-on-failure",
    serviceWorkers: "block",
    locale: "tr-TR",
  },
  projects: [
    { name: "desktop", testIgnore: /mobile.spec.ts/, use: { ...devices["Desktop Chrome"], ...(channel ? { channel } : {}) } },
    {
      name: "mobile",
      testMatch: /mobile\.spec\.ts/,
      use: { ...devices["Pixel 7"], ...(channel ? { channel } : {}) },
    },
  ],
  webServer: {
    command: `npx tsx scripts/e2e-prepare.ts && npm run build && npx next start -H 127.0.0.1 -p ${port}`,
    url: `${baseURL}/api/health`,
    reuseExistingServer: false,
    timeout: 300_000,
    stdout: "pipe",
    stderr: "pipe",
    env: Object.fromEntries(Object.entries(process.env).filter((e): e is [string, string] => typeof e[1] === "string")),
  },
});
