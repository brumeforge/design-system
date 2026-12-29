import { defineConfig, devices } from "@playwright/test";

// Two worktrees that run at the same time each need their own PORT.
const BASE_URL = `http://127.0.0.1:${process.env.PORT ?? 8930}`;
const browsers = { chromium: "Desktop Chrome", firefox: "Desktop Firefox", webkit: "Desktop Safari" };

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL: BASE_URL },
  webServer: { command: "node tools/site.mjs && node tests/server.mjs", url: `${BASE_URL}/examples/foundation.html` },
  projects: Object.entries(browsers).map(([name, device]) => ({
    name,
    // Firefox would play the sounds of the pages aloud. Chromium is already silent.
    use: { ...devices[device], ...(name === "firefox" && { launchOptions: { firefoxUserPrefs: { "media.volume_scale": "0.0" } } }) },
  })),
});
