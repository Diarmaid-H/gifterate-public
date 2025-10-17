import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import istanbul from "vite-plugin-istanbul";

// https://vite.dev/config/

console.log(" COVERAGE =", process.env.COVERAGE);

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    istanbul({
      include: "src/**/*.{ts,tsx}",
      exclude: ["node_modules", "cypress", "tests"],
      extension: [".ts", ".tsx"],
      requireEnv: true, // only instrument when env var set
    }),
  ],
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      "/api": "http://localhost:5000",
    },
  },
});
