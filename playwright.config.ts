import { defineConfig, devices } from '@playwright/test';

// Pruebas de punta a punta sobre el sitio construido (npm run build antes de npm test).
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: process.env.BASE_URL ?? 'http://localhost:4321' },
  projects: [
    { name: 'escritorio', use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 900 } } },
    { name: 'celular', use: { ...devices['Pixel 7'] } },
  ],
  // Con BASE_URL (sitio publicado) no se levanta el servidor local.
  webServer: process.env.BASE_URL ? undefined : { command: 'node scripts/servidor-local.mjs 4321', url: 'http://localhost:4321', reuseExistingServer: !process.env.CI },
});
