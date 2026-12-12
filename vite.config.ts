import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base './' lets the build run from any folder or static host.
export default defineConfig({
  base: './',
  plugins: [react()],
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
} as never)
