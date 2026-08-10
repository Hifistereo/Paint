import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { generateServiceWorker } from './scripts/generate-sw';

export default defineConfig({
  plugins: [react(), generateServiceWorker('paint')],
  // Relative assets work on both user Pages sites and /repository-name/ sites.
  base: './',
});
