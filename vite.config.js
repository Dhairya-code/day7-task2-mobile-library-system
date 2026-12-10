import { defineConfig, loadEnv } from 'vite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(({ mode }) => {
  // Load env variables for the current mode (development, staging, production)
  const env = loadEnv(mode, process.cwd(), '');
  const isProd = mode === 'production';

  return {
    root: '.',
    publicDir: 'public',
    resolve: {
      // Absolute import aliases
      alias: {
        '@': path.resolve(__dirname, 'src'),
        '@config': path.resolve(__dirname, 'src/config'),
        '@utils': path.resolve(__dirname, 'src/utils'),
        '@services': path.resolve(__dirname, 'src/services'),
        '@styles': path.resolve(__dirname, 'src/styles'),
        '@assets': path.resolve(__dirname, 'src/assets'),
      },
    },
    define: {
      __APP_VERSION__: JSON.stringify(process.env.npm_package_version || '1.0.0'),
      __BUILD_MODE__: JSON.stringify(mode),
    },
    css: {
      devSourcemap: !isProd,
    },
    build: {
      outDir: 'dist',
      assetsDir: 'assets',
      target: 'es2022',
      sourcemap: !isProd,
      minify: isProd ? 'esbuild' : false,
      cssCodeSplit: true,
      // Inline small assets (< 4KB) as base64; emit larger ones with content hashes
      assetsInlineLimit: 4096,
      rollupOptions: {
        output: {
          // Deterministic chunking for better long-term caching
          manualChunks(id) {
            if (id.includes('src/config')) return 'config';
            if (id.includes('src/services') || id.includes('src/utils')) return 'core';
          },
          assetFileNames: 'assets/[name]-[hash][extname]',
          chunkFileNames: 'assets/js/[name]-[hash].js',
          entryFileNames: 'assets/js/[name]-[hash].js',
        },
      },
    },
    server: {
      port: Number(env.VITE_PORT) || 5173,
      open: false,
      strictPort: false,
    },
    test: {
      environment: 'node',
      include: ['tests/**/*.test.js'],
    },
  };
});
