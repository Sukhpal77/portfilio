import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  workers: 2,
  fullyParallel: true,
  timeout: 60000,
  snapshotPathTemplate: "{testDir}/baselines/{arg}{ext}",
  use: {
    baseURL: "http://127.0.0.1:3129",
    viewport: { width: 1440, height: 900 },
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
    screenshot: "only-on-failure",
  },
  expect: {
    timeout: 10000,
    toHaveScreenshot: { maxDiffPixelRatio: 0.003, threshold: 0.15 },
  },
  webServer: {
    command: "npm run start -- -H 127.0.0.1 -p 3129",
    url: "http://127.0.0.1:3129",
    reuseExistingServer: true,
  },
  reporter: [["list"], ["json", { outputFile: "test-results/results.json" }]],
});

