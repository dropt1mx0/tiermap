import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 850,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'react-vendor',
              test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/,
              priority: 40,
            },
            {
              name: 'three-vendor',
              test: /[\\/]node_modules[\\/]three[\\/]/,
              priority: 30,
              includeDependenciesRecursively: false,
            },
            {
              name: 'r3f-vendor',
              test: /[\\/]node_modules[\\/]@react-three[\\/]fiber[\\/]/,
              priority: 25,
              includeDependenciesRecursively: false,
            },
            {
              name: 'postprocessing-vendor',
              test: /[\\/]node_modules[\\/](postprocessing|@react-three[\\/]postprocessing|n8ao)[\\/]/,
              priority: 20,
              includeDependenciesRecursively: false,
            },
          ],
        },
      },
    },
  },
});
