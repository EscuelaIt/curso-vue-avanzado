import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import path from 'node:path'

export default defineConfig({
  plugins: [vue()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    coverage: {
      enabled: true,
      provider: 'istanbul',
      reportsDirectory: './coverage',
      include: ['src/**/*.{ts,tsx,vue}'],
      exclude: ['**/*.d.ts', 'src/main.ts'],
      reporter: ['text', 'html'],
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@users': path.resolve(__dirname, './src/domains/users'),
      '@auth': path.resolve(__dirname, './src/domains/auth'),
      '@dashboard': path.resolve(__dirname, './src/domains/dashboard'),
      '@settings': path.resolve(__dirname, './src/domains/settings'),
      '@comments': path.resolve(__dirname, './src/domains/comments'),
      '@core': path.resolve(__dirname, './src/core'),
    },
  },
})
