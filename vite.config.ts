import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Link previews need an absolute image URL. Netlify sets URL to the site's main address at build time.
const absoluteSocialImage = {
  name: 'absolute-social-image',
  transformIndexHtml: (html: string) =>
    process.env.NETLIFY && process.env.URL
      ? html.replace('property="og:image" content="/', `property="og:image" content="${process.env.URL}/`)
      : html,
};

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), absoluteSocialImage],
  resolve: {
    tsconfigPaths: true,
  },
  server: {
    port: 3000,
    open: true,
  },
  build: {
    outDir: 'build',
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: './src/setupTests.ts',
  },
});
