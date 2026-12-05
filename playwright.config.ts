import { defineConfig } from '@playwright/test'
import path from 'path'

const TEST_DB = path.resolve('takeownership.test.db')

export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  globalSetup: './e2e/global-setup.ts',
  use: {
    baseURL: 'http://localhost:5174',
    channel: 'chrome',
  },
  webServer: [
    {
      command: 'uv run uvicorn backend.app.main:app --port 8001',
      url: 'http://localhost:8001/health',
      reuseExistingServer: false,
      timeout: 20_000,
      env: {
        DB_PATH: TEST_DB,
      },
    },
    {
      command: 'npm run dev --workspace=frontend -- --port 5174',
      url: 'http://localhost:5174',
      reuseExistingServer: false,
      timeout: 25_000,
      env: {
        BACKEND_PORT: '8001',
      },
    },
  ],
})
