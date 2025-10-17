import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './vitest.setup.ts',
    globals: true,
    exclude: [
      'node_modules',
      'dist',
      '.git',
      '**/mockData/**'
    ],
    coverage: {
      reporter: ['text', 'html'],
      exclude: [
        '**/data/questionsData.ts',
        '**/pages/AllProducts.tsx',
        '**/pages/About.tsx',
        'eslint.config.js',
        'vite.config.ts',
        'vitest.config.ts',
        'src/App.tsx',
        'src/AppRoutes.tsx',
        'src/main.tsx',
        'src/components/AdminProductCard.tsx',
        'src/components/AdminProductGrid.tsx',
        'src/components/TermsModal.tsx',
        'src/components/AboutHero.tsx',
        'src/components/AboutStory.tsx',
        'src/components/AboutHowItWorks.tsx',
        'src/components/LoadingSpinner.tsx',
        'src/components/SignUpConfirmation.tsx',
        'src/pages/About.tsx',
        'src/pages/Home.tsx',
        'src/pages/NoPage.tsx',
        'cypress/**',
        'cypress.config.cjs',
        'vite-env.d.ts',

      ],
    },
  },
});
