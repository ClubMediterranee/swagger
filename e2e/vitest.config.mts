import { defineConfig } from "vitest/config";

// Browser tests of swagger-ui-v3 and the standalone, run with `yarn test:e2e` (not part of `yarn test`).
// They need a Playwright Chromium (`yarn dlx playwright@1.42.1 install chromium`), or set E2E_CHROME_CHANNEL=chrome
// to drive the installed Google Chrome (the default when CI is set).
export default defineConfig({
  test: {
    include: ["**/*.e2e.ts"],
    environment: "node",
    testTimeout: 60_000,
    hookTimeout: 180_000,
    fileParallelism: false
  }
});
