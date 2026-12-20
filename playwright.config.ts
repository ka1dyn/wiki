import { defineConfig, devices } from "@playwright/test";

/**
 * E2E smoke tests that pin down behavior before the redesign.
 *
 * - smoke: desktop and mobile. Locates elements by role, text, and href (not CSS classes) so it survives the redesign.
 * - baseline: records "before redesign" screenshots. Not an assertion; runs only on demand (npm run test:baseline).
 *
 * The dev server runs `next dev` directly, not `npm run dev`
 * (npm run dev runs `contents-update`, which pulls the content submodule to its latest commit).
 * src/generated/*.json must exist, so run `npm run generate` at least once first.
 */
const PORT = 3000;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  webServer: {
    command: `npx next dev --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  projects: [
    {
      name: "desktop",
      testMatch: /smoke\.spec\.ts/,
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
    {
      name: "mobile",
      testMatch: /smoke\.spec\.ts/,
      use: { ...devices["Pixel 7"] },
    },
    {
      name: "baseline-desktop",
      testMatch: /baseline\.spec\.ts/,
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
    {
      name: "baseline-mobile",
      testMatch: /baseline\.spec\.ts/,
      use: { ...devices["Pixel 7"] },
    },
  ],
});
