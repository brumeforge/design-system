import { defineConfig, devices } from "@playwright/test";

const browsers = { chromium: "Desktop Chrome", firefox: "Desktop Firefox", webkit: "Desktop Safari" };

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL: "http://127.0.0.1:8930" },
  webServer: { command: "node tools/site.mjs && node tests/server.mjs", url: "http://127.0.0.1:8930/examples/foundation.html" },
  projects: Object.entries(browsers).map(([name, device]) => ({ name, use: devices[device] })),
});
