import { defineConfig } from 'vite';

// GitHub Pages serve o site em /portfolio/
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/portfolio/' : '/',
}));
