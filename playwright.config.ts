import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  workers: 1,
  use: {
    baseURL: 'http://localhost:8084',
    headless: true,
  },
  webServer: {
    command: 'npx expo start --web --port 8084',
    env: {
      CI: '1',
      EXPO_PUBLIC_API_BASE_URL: 'http://localhost:3000',
    },
    reuseExistingServer: false,
    timeout: 120_000,
    url: 'http://localhost:8084',
  },
});
