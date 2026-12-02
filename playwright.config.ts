import {defineConfig, devices} from '@playwright/test';

// Tests run against the real static export, served under the same sub-path GitHub Pages uses.
export const BASE_PATH = process.env.TEST_BASE_PATH ?? '/abdulhadi-bakhsh-portfolio';
const PORT = 4173;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  reporter: [['list'], ['html', {open: 'never'}]],
  use: {baseURL: `http://localhost:${PORT}${BASE_PATH}/`, ...devices['Desktop Chrome']},
  webServer: {
    command: `NEXT_PUBLIC_BASE_PATH=${BASE_PATH} npx next build && BASE_PATH=${BASE_PATH} PORT=${PORT} node scripts/serve-static.mjs`,
    url: `http://localhost:${PORT}${BASE_PATH}/`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
