import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const build = String(Date.now());

export default defineConfig({
  define: { __BUILD__: JSON.stringify(build) },
  // Percorsi relativi: GitHub Pages serve il sito in una sottocartella.
  base: './',
  // version.json dice alle app aperte che ce n'è una più nuova.
  plugins: [react(), { name: 'version', generateBundle() { this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ build }) }); } }],
  test: { environment: 'jsdom', include: ['tests/**/*.test.{ts,tsx}'] },
});
